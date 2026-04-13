

import React, { useState } from 'react';
import type { LegalActionProposal } from '../types';
import { proposeLegalActions } from '../services/geminiService'; // Importación local
import Card from './Card';
import HelpButton from './HelpButton';

interface NarrativeInputStepProps {
    onNarrativeSubmit: (narrative: string, proposals: LegalActionProposal[]) => void;
    onBack: () => void;
}

const NarrativeInputStep: React.FC<NarrativeInputStepProps> = ({ onNarrativeSubmit, onBack }) => {
    const [narrative, setNarrative] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async () => {
        if (!narrative.trim()) {
            setError('La narración de hechos no puede estar vacía.');
            return;
        }
        setIsLoading(true);
        setError(null);
        try {
            // Se llama directamente a la función del servicio de Gemini en el frontend.
            const proposals = await proposeLegalActions(narrative);

            if(proposals.length === 0) {
                 throw new Error("La IA no pudo determinar una acción legal viable. Por favor, sea más detallado en la narración.");
            }
            onNarrativeSubmit(narrative, proposals);
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Ocurrió un error desconocido.';
            setError(message);
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex justify-between items-center">
                <button onClick={onBack} className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                    Volver al Centro de Comando
                </button>
                <HelpButton />
            </div>
            <Card
                title="Diseñar Estrategia: La Narración de los Hechos"
                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>}
            >
                <p className="text-slate-500 text-sm mb-4">
                    Describa los hechos del caso en lenguaje natural, tal como se los contaría un cliente. Sea lo más detallado posible. Incluya fechas, actores, eventos clave y el resultado deseado. La IA analizará esta narración para proponer las acciones legales más efectivas.
                </p>

                {error && (
                    <div className="p-3 mb-4 text-sm text-red-800 bg-red-100 rounded-lg border border-red-500" role="alert">
                        <span className="font-bold">Error:</span> {error}
                    </div>
                )}

                <textarea
                    id="narrative-input"
                    name="narrative-input"
                    value={narrative}
                    onChange={(e) => setNarrative(e.target.value)}
                    placeholder="Ej: El día 15 de marzo de 2024, mi cliente Juan Pérez fue despedido de su trabajo en la empresa XYZ sin justa causa. No se le notificó por escrito ni se le pagó la liquidación correspondiente..."
                    rows={15}
                    className="w-full p-4 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 text-base leading-relaxed"
                    disabled={isLoading}
                />
            </Card>

             <div className="text-center pt-4">
                <button
                    onClick={handleSubmit}
                    disabled={isLoading || !narrative.trim()}
                    className="w-full md:w-auto flex items-center justify-center gap-3 px-12 py-4 bg-blue-600 text-white text-lg font-bold rounded-lg shadow-lg hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500 focus:ring-opacity-50 disabled:bg-slate-400 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
                >
                    {isLoading ? (
                        <>
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                            <span>Analizando Situación...</span>
                        </>
                    ) : (
                        <>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                            <span>Proponer Estrategias</span>
                        </>
                    )}
                </button>
            </div>
        </div>
    );
};

export default NarrativeInputStep;