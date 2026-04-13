import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import type { FullAnalysisResult, JudgePersonality } from '../types';
import * as Prompts from '../services/promptManager';
import { useChatSession, Message } from '../hooks/useChatSession';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import { useAnalysis } from '../context/AnalysisContext';
import { generateOpeningStatement } from '../services/geminiService';

// --- TYPE DEFINITIONS ---
type AiMode = 'STRATEGIC_COLLABORATOR' | 'STRATEGIC_ADVERSARY' | 'JUDGE' | 'WITNESS';

// --- MODE CONFIGURATION ---
const modeConfig: Record<AiMode, { label: string; icon: React.ReactNode; author: string; openingLine: string | null; }> = {
    STRATEGIC_COLLABORATOR: {
        label: 'Socio Estratégico',
        icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>,
        author: 'Socio IA',
        openingLine: null, // Indicates it needs to be generated
    },
    STRATEGIC_ADVERSARY: {
        label: 'Adversario (Sparring)',
        icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>,
        author: 'Adversario IA',
        openingLine: "Estoy listo. Presente su primer argumento y le demostraré por qué no resistirá un contrainterrogatorio.",
    },
    JUDGE: {
        label: 'Simulación: Juez',
        icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" /></svg>,
        author: 'Juez Simulado',
        openingLine: "Se declara abierta la sesión. Doctor/a, tiene la palabra para que presente sus alegatos.",
    },
    WITNESS: {
        label: 'Simulación: Testigo',
        icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>,
        author: 'IA "Sócrates"',
        openingLine: null, // Indicates it needs to be generated
    },
};

const personalityProfiles: Record<JudgePersonality, { name: string; description: string; icon: React.ReactNode }> = {
    EQUILIBRADO: { name: "Equilibrado", description: "Riguroso y justo, busca un balance entre la ley y la equidad.", icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" /></svg> },
    GARANTISTA: { name: "Garantista", description: "Enfocado en la protección de los derechos fundamentales y el debido proceso.", icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg> },
    FORMALISTA: { name: "Formalista", description: "Se adhiere estrictamente a la letra de la ley y los procedimientos formales.", icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg> },
    PUNITIVISTA: { name: "Punitivista", description: "Inclinado a la sanción y escéptico ante los argumentos de la defensa.", icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg> },
};

// --- COMPONENT ---
interface LegalConsultantChatProps {
    onPromoteToAnnotation: (text: string, author?: string) => void;
    onPromoteToRefinement: (text: string, author?: string) => void;
}

const LegalConsultantChat: React.FC<LegalConsultantChatProps> = ({ onPromoteToAnnotation, onPromoteToRefinement }) => {
    const [activeMode, setActiveMode] = useState<AiMode>('STRATEGIC_COLLABORATOR');
    const [textInput, setTextInput] = useState('');
    const [selectedPersonality, setSelectedPersonality] = useState<JudgePersonality>('EQUILIBRADO');
    const [initialMessageForNextMode, setInitialMessageForNextMode] = useState<string | null>(null);
    const { analysisResult } = useAnalysis();

    const { messages, isProcessing, error: chatError, sendMessage, setMessages, reset: resetChatSession } = useChatSession(activeMode, analysisResult!, selectedPersonality, modeConfig);
    const { speak, stop: stopSpeaking, isSpeaking } = useSpeechSynthesis();
    const { 
        startListening, 
        stopListening, 
        isListening, 
        error: recognitionError, 
        isSupported: isRecognitionSupported,
        permissionStatus
    } = useSpeechRecognition(
        setTextInput, // Update text input with interim transcript
        (finalTranscript) => handleSendText(null, finalTranscript) // Send final transcript automatically
    );

    const messagesEndRef = useRef<HTMLDivElement>(null);
    useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

    const status = useMemo(() => {
        if (isListening) return 'LISTENING';
        if (isProcessing) return 'PROCESSING';
        if (isSpeaking) return 'SPEAKING';
        if (chatError || (recognitionError && permissionStatus !== 'denied')) return 'ERROR';
        return 'IDLE';
    }, [isListening, isProcessing, isSpeaking, chatError, recognitionError, permissionStatus]);
    
    const displayStatus = useMemo(() => {
        if (permissionStatus === 'checking') {
            return { text: 'Verificando permisos de micrófono...', color: 'bg-slate-400' };
        }
        if (permissionStatus === 'denied') {
            return { text: 'Acceso a micrófono denegado', color: 'bg-red-500' };
        }
        if (permissionStatus === 'prompt' && status === 'IDLE') {
            return { text: 'Se requiere permiso de micrófono', color: 'bg-amber-500' };
        }
        
        switch (status) {
            case 'LISTENING': return { text: 'Escuchando... (Haga clic para detener)', color: 'bg-red-500 animate-pulse' };
            case 'PROCESSING': return { text: 'La IA está pensando...', color: 'bg-amber-500 animate-pulse' };
            case 'SPEAKING': return { text: 'La IA está hablando... (Haga clic para interrumpir)', color: 'bg-violet-500' };
            case 'ERROR': return { text: 'Error', color: 'bg-red-500' };
            case 'IDLE':
            default: return { text: 'Listo para su entrada', color: 'bg-green-500' };
        }
    }, [status, permissionStatus]);

    // "Turno Cero" o "Cambio de Modo"
    useEffect(() => {
        const initializeOrTransition = async () => {
            if (!analysisResult) return;
    
            stopSpeaking();
            stopListening();
            resetChatSession(''); // Siempre resetea el historial al cambiar de modo
    
            // Si es una transición programática (Debate/Refutación)
            if (initialMessageForNextMode) {
                const messageToSend = initialMessageForNextMode;
                setInitialMessageForNextMode(null); // Consume el mensaje para evitar reenvíos
                const aiResponse = await sendMessage(messageToSend);
                if (aiResponse) {
                    speak(aiResponse, { onEnd: () => {} });
                }
            } else { // Si es un inicio de sesión normal (cambio manual de modo)
                const config = modeConfig[activeMode];
                let openingText = config.openingLine;
                const iaMessageId = `id-ia-${Date.now()}`;
    
                if (openingText === null) {
                    const placeholderMessage: Message = { id: iaMessageId, speaker: 'system', text: `El IA (${config.label}) está preparando su saludo...`, isStreaming: false };
                    setMessages([placeholderMessage]);
                    try {
                        if (activeMode === 'STRATEGIC_COLLABORATOR' || activeMode === 'WITNESS') {
                           openingText = await generateOpeningStatement(activeMode, analysisResult);
                        } else {
                           throw new Error("Modo de apertura no configurado para generación.");
                        }
                    } catch(e) {
                        const errorMsg = e instanceof Error ? e.message : "Error desconocido";
                        openingText = `Hubo un error al generar mi saludo: ${errorMsg}. ¿En qué puedo ayudarle?`;
                    }
                }
                
                const firstMessage: Message = { id: iaMessageId, speaker: 'ia', text: openingText! };
                setMessages([firstMessage]);
                speak(openingText!, { onEnd: () => {} });
            }
        };
    
        initializeOrTransition();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeMode, selectedPersonality, analysisResult]);


    const handleSendText = useCallback(async (e: React.FormEvent | null, text?: string) => {
        e?.preventDefault();
        const textToSend = (text || textInput).trim();
        if (!textToSend || status === 'PROCESSING' || status === 'SPEAKING') return;

        setTextInput('');
        const aiResponse = await sendMessage(textToSend);
        if (aiResponse) {
            speak(aiResponse, { onEnd: () => {} });
        }
    }, [textInput, status, sendMessage, speak]);

    const handleToggleVoice = () => {
        if (!isRecognitionSupported) return;

        if (isListening) {
            stopListening();
        } else if (isSpeaking || isProcessing) {
            stopSpeaking();
        } else {
            startListening();
        }
    };
    
    const handleDebate = (argument: string) => {
        setInitialMessageForNextMode(argument);
        setActiveMode('STRATEGIC_ADVERSARY');
    };

    const handleRefute = (critique: string) => {
        const prompt = `El modo adversario presentó la siguiente crítica: "${critique}". Ayúdame a construir la refutación más sólida y bien fundamentada contra este punto específico.`;
        setInitialMessageForNextMode(prompt);
        setActiveMode('STRATEGIC_COLLABORATOR');
    };

    const StatusIndicator: React.FC = () => {
        const current = displayStatus;
        return <div className="flex items-center gap-2"><div className={`w-2.5 h-2.5 rounded-full ${current.color}`}></div><span className="text-xs font-semibold text-slate-600">{current.text}</span></div>;
    };
    
    return (
        <div className="flex flex-col h-full bg-white">
            <header className="flex-shrink-0 p-3 border-b border-slate-200">
                <div className="flex items-center gap-2">
                    <label htmlFor="ai-mode-select" className="text-sm font-bold text-slate-700 whitespace-nowrap">Personalidad IA:</label>
                    <select id="ai-mode-select" name="ai-mode-select" value={activeMode} onChange={e => setActiveMode(e.target.value as AiMode)} disabled={status !== 'IDLE'} className="w-full p-1.5 text-sm bg-slate-100 border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:bg-slate-200">
                        {(Object.keys(modeConfig) as AiMode[]).map(key => <option key={key} value={key}>{modeConfig[key].label}</option>)}
                    </select>
                </div>
            </header>

            <main className="flex-1 p-4 overflow-y-auto min-h-0 bg-slate-50">
                {activeMode === 'JUDGE' && messages.length <= 1 && (
                     <div className="mb-4">
                        <h4 className="font-bold text-slate-700 text-center text-sm mb-3">Seleccione la Personalidad del Juez</h4>
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                            {(Object.keys(personalityProfiles) as JudgePersonality[]).map(key => (
                                <button key={key} onClick={() => setSelectedPersonality(key)} className={`p-2 rounded-md border-2 text-center transition-all duration-200 ${selectedPersonality === key ? 'bg-blue-100 border-blue-500' : 'bg-white border-slate-200 hover:border-blue-400'}`}>
                                    <span className="font-bold text-slate-800 text-sm">{personalityProfiles[key].name}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                )}
                <div className="space-y-4 text-sm">
                    {messages.map((msg, index) => (
                        <div key={index} className="group">
                            {msg.speaker === 'system' ? (
                                <div className="text-center text-xs text-slate-500 p-2 my-2 border-t border-b border-slate-200">{msg.text}</div>
                            ) : (
                                <div className={`flex gap-3 ${msg.speaker === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`p-3 rounded-lg max-w-[80%] shadow-sm ${msg.speaker === 'user' ? 'bg-blue-600 text-white' : 'bg-white text-slate-800 border border-slate-200'}`}>
                                        <span className="font-bold block mb-1 text-xs uppercase tracking-wider">{msg.speaker === 'user' ? 'Usted' : modeConfig[activeMode].author}</span>
                                        {msg.text}
                                        {msg.isStreaming && <span className="inline-block w-2 h-4 bg-slate-400 animate-pulse ml-1 align-middle"></span>}
                                    </div>
                                </div>
                            )}
                             {msg.speaker === 'ia' && !msg.isStreaming && (
                                <div className="mt-2 ml-12 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2">
                                    <button onClick={() => onPromoteToAnnotation(msg.text, modeConfig[activeMode].author)} className="flex items-center gap-1.5 px-2 py-1 text-xs rounded-md bg-slate-200 text-slate-600 hover:bg-slate-300 border border-slate-300 shadow-sm">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" /></svg>
                                        Añadir a Hallazgo
                                    </button>
                                     <button onClick={() => onPromoteToRefinement(msg.text, modeConfig[activeMode].author)} className="flex items-center gap-1.5 px-2 py-1 text-xs rounded-md bg-blue-100 text-blue-700 hover:bg-blue-200 border border-blue-300 shadow-sm">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                        Promover a Refinamiento
                                    </button>
                                    {activeMode === 'STRATEGIC_COLLABORATOR' && (
                                        <button onClick={() => handleDebate(msg.text)} className="flex items-center gap-1.5 px-2 py-1 text-xs rounded-md bg-purple-100 text-purple-700 hover:bg-purple-200 border border-purple-300 shadow-sm">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7.014A8.003 8.003 0 0121 10c0 3-1.5 7-6 7a8.003 8.003 0 01-4.943-1.586z" /></svg>
                                            Debatir
                                        </button>
                                    )}
                                    {activeMode === 'STRATEGIC_ADVERSARY' && (
                                        <button onClick={() => handleRefute(msg.text)} className="flex items-center gap-1.5 px-2 py-1 text-xs rounded-md bg-amber-100 text-amber-700 hover:bg-amber-200 border border-amber-300 shadow-sm">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                                            Refutar
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                     {(chatError || (recognitionError && permissionStatus !== 'denied')) && (
                         <div className="p-3 text-sm text-red-800 bg-red-100 rounded-lg border border-red-500">
                             <span className="font-bold">Error:</span> {chatError || recognitionError}
                         </div>
                    )}
                    <div ref={messagesEndRef}></div>
                </div>
            </main>

            <footer className="p-3 border-t border-slate-200 bg-white flex-shrink-0 space-y-2">
                <StatusIndicator />
                 {permissionStatus === 'denied' && (
                    <div className="text-xs text-center text-red-700 bg-red-100 p-2 rounded-md">
                        <strong>Acción Requerida:</strong> El acceso al micrófono está bloqueado. Por favor, habilítelo en la configuración de su navegador para usar el dictado por voz.
                    </div>
                )}
                <form onSubmit={handleSendText} className="flex items-start gap-2">
                    <textarea
                        id="chat-input"
                        name="chat-input"
                        value={textInput}
                        onChange={(e) => setTextInput(e.target.value)}
                        placeholder={isListening ? 'Dictando...' : "Escriba un mensaje o use el micrófono..."}
                        className="w-full px-3 py-2 bg-slate-100 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 text-sm resize-none"
                        disabled={status === 'PROCESSING' || status === 'SPEAKING'}
                        rows={3}
                        onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) handleSendText(e); }}
                    />
                    <div className="flex flex-col gap-2">
                         <button
                            type="button"
                            onClick={handleToggleVoice}
                            disabled={!isRecognitionSupported || permissionStatus === 'denied' || permissionStatus === 'checking'}
                            className={`p-2 rounded-full transition-colors text-white ${isListening ? 'bg-red-500 hover:bg-red-600' : 'bg-blue-600 hover:bg-blue-700'} disabled:bg-slate-400 disabled:cursor-not-allowed`}
                            aria-label={
                                isListening ? 'Detener dictado' : 
                                (isSpeaking ? 'Interrumpir a la IA' : 
                                (permissionStatus === 'denied' ? 'Micrófono deshabilitado' : 'Iniciar dictado'))
                            }
                        >
                            {isListening 
                              ? <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 9a1 1 0 000 2h6a1 1 0 100-2H7z" clipRule="evenodd" /></svg>
                              : <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M7 4a3 3 0 016 0v6a3 3 0 11-6 0V4z" /><path d="M5.5 8.5a.5.5 0 01.5.5v1.5a4 4 0 004 4h0a4 4 0 004-4V9a.5.5 0 011 0v1.5a5 5 0 01-5 5h0a5 5 0 01-5-5V9a.5.5 0 01.5-.5z" /></svg>
                            }
                        </button>
                         <button
                            type="submit"
                            disabled={!textInput.trim() || status === 'PROCESSING' || status === 'SPEAKING'}
                            className="p-2 rounded-full transition-colors text-white bg-slate-700 hover:bg-slate-800 disabled:bg-slate-400"
                            aria-label="Enviar mensaje"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.428A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" /></svg>
                        </button>
                    </div>
                </form>
            </footer>
        </div>
    );
};

export default LegalConsultantChat;