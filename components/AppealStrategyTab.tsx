import React, { useState } from 'react';
import type { AnalysisReport, AIPersonality, CriticalPoint, CaseDocumentType } from '../types';
import InfoTooltip from './InfoTooltip';
import { generateDraftDocx } from '../services/documentGenerator';

interface DraftingAssistantTabProps {
    report: AnalysisReport;
    aiPersonality: AIPersonality;
    documentType: CaseDocumentType;
    onGenerateDraft: (report: AnalysisReport, considerations: string) => void;
    isLoading: boolean;
    draftText: string | null;
    error: string | null;
}

type DraftMode = 'exhaustive' | 'manual';

const DraftingAssistantTab: React.FC<DraftingAssistantTabProps> = ({ report, aiPersonality, documentType, onGenerateDraft, isLoading, draftText, error }) => {
    const [isExporting, setIsExporting] = useState(false);
    const [isCopied, setIsCopied] = useState(false);
    const [draftMode, setDraftMode] = useState<DraftMode>('exhaustive');
    const [selectedPoints, setSelectedPoints] = useState<Set<string>>(() => new Set(report.criticalPoints.map(p => p.id)));
    const [additionalConsiderations, setAdditionalConsiderations] = useState('');

    const handleModeChange = (mode: DraftMode) => {
        setDraftMode(mode);
        if (mode === 'exhaustive') {
            setSelectedPoints(new Set(report.criticalPoints.map(p => p.id)));
        }
    };
    
    const handleTogglePoint = (id: string) => {
        setSelectedPoints(prev => {
            const newSet = new Set(prev);
            if (newSet.has(id)) {
                newSet.delete(id);
            } else {
                newSet.add(id);
            }
            return newSet;
        });
    };

    const handleGenerateDraft = () => {
        const pointsToDraft = report.criticalPoints.filter(p => selectedPoints.has(p.id));
        const reportForDrafting: AnalysisReport = { ...report, criticalPoints: pointsToDraft };
        onGenerateDraft(reportForDrafting, additionalConsiderations);
    };

    const handleCopy = () => {
        if (!draftText) return;
        navigator.clipboard.writeText(draftText);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    };
    
    const handleExportDraft = async () => {
        if (!draftText) return;
        setIsExporting(true);
        try {
            await generateDraftDocx(draftText, 'Borrador_Inicial.docx');
        } catch (err) {
            console.error("Failed to export draft:", err);
        } finally {
            setIsExporting(false);
        }
    };

    const { title, description, buttonText } = {
        'RULING': { 
            title: 'Asistente de Redacción de Apelación (Borrador Inicial)',
            description: 'Seleccione los hallazgos que desea incluir y la IA redactará un borrador del recurso. Este borrador será luego sometido a un "stress test".',
            buttonText: 'Generar Borrador de Apelación',
        },
        'LAWSUIT': { 
            title: 'Asistente de Redacción de Contestación (Borrador Inicial)',
            description: 'Seleccione las debilidades a explotar y la IA redactará un borrador de la contestación. Este borrador será luego sometido a un "stress test".',
            buttonText: 'Generar Borrador de Contestación',
        },
        'ANSWER': { 
            title: 'Asistente de Redacción de Réplica (Borrador Inicial)',
            description: 'Seleccione los puntos a refutar y la IA redactará un borrador de réplica. Este borrador será luego sometido a un "stress test".',
            buttonText: 'Generar Borrador de Réplica',
        },
        'OTHER': {
            title: 'Asistente de Redacción Estratégica (Borrador Inicial)',
            description: 'Seleccione los hallazgos a incluir y la IA redactará un borrador. Este borrador será luego sometido a un "stress test".',
            buttonText: 'Generar Borrador de Documento',
        }
    }[documentType];

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Left Panel: Config and Considerations */}
            <div className="md:col-span-1 bg-white p-4 rounded-lg border border-slate-200 h-full flex flex-col">
                <h3 className="text-lg font-bold text-slate-800 mb-4">Configuración de Redacción</h3>
                
                <div className="mb-4">
                    <label className="text-sm font-bold text-slate-700 mb-2 block">Modo de Inclusión de Hallazgos</label>
                    <div className="grid grid-cols-2 gap-2 text-center text-sm">
                        <button onClick={() => handleModeChange('exhaustive')} disabled={!!draftText} className={`p-3 rounded-md cursor-pointer border-2 transition-all ${draftMode === 'exhaustive' ? 'border-blue-500 bg-blue-50' : 'border-slate-200 bg-slate-50 hover:bg-slate-100'} disabled:opacity-50 disabled:cursor-not-allowed`}>
                            <span className="font-bold text-slate-800">Exhaustivo</span>
                            <p className="text-xs text-slate-500">Incluir todo</p>
                        </button>
                        <button onClick={() => handleModeChange('manual')} disabled={!!draftText} className={`p-3 rounded-md cursor-pointer border-2 transition-all ${draftMode === 'manual' ? 'border-blue-500 bg-blue-50' : 'border-slate-200 bg-slate-50 hover:bg-slate-100'} disabled:opacity-50 disabled:cursor-not-allowed`}>
                            <span className="font-bold text-slate-800">Manual</span>
                            <p className="text-xs text-slate-500">Seleccionar</p>
                        </button>
                    </div>
                </div>

                <div className="flex-grow flex flex-col min-h-0">
                    <label className="text-sm font-bold text-slate-700 mb-2 flex items-center">
                        Hallazgos a Incluir ({selectedPoints.size}/{report.criticalPoints.length})
                        <InfoTooltip text={draftMode === 'exhaustive' ? 'Modo Exhaustivo: Se incluirán todos los hallazgos identificados para crear el argumento más denso y completo posible.' : 'Modo Manual: Active las casillas de los hallazgos que desea que la IA utilice para construir el borrador.'} />
                    </label>
                    <div className="flex-grow bg-slate-100 p-3 rounded-md text-sm text-slate-600 mb-4 overflow-y-auto border border-slate-200">
                        {report.criticalPoints.length > 0 ? (
                             <ul className="space-y-2">
                                {report.criticalPoints.map(point => (
                                    <li key={point.id}>
                                        <label htmlFor={`cp-checkbox-${point.id}`} className={`flex items-start gap-2 transition-opacity ${draftMode === 'manual' || selectedPoints.has(point.id) ? 'opacity-100' : 'opacity-50'} ${draftText ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
                                            <input 
                                                id={`cp-checkbox-${point.id}`}
                                                name={`cp-checkbox-${point.id}`}
                                                type="checkbox" 
                                                checked={selectedPoints.has(point.id)} 
                                                onChange={() => handleTogglePoint(point.id)}
                                                disabled={draftMode === 'exhaustive' || !!draftText}
                                                className="mt-0.5"
                                            />
                                            <span className="font-semibold text-slate-800 flex-1">{point.type}</span>
                                        </label>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p>No se encontraron hallazgos en el análisis.</p>
                        )}
                    </div>
                </div>
                 <div>
                    <label htmlFor="considerations" className="flex items-center text-sm font-bold text-slate-700 mb-2">
                        Instrucciones Adicionales para el Redactor
                        <InfoTooltip text="Añada aquí cualquier instrucción de último minuto, como un tono específico, un argumento que deba tener prioridad, o un detalle formal del documento. Los insights estratégicos del chat deben añadirse como anotaciones al informe principal." />
                    </label>
                    <textarea
                        id="considerations"
                        name="considerations"
                        value={additionalConsiderations}
                        onChange={(e) => setAdditionalConsiderations(e.target.value)}
                        placeholder="Ej: Dar prioridad al vicio de procedimiento. El tono debe ser deferente pero firme..."
                        rows={6}
                        className="w-full p-3 bg-slate-50 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 text-sm"
                        disabled={!!draftText}
                    />
                </div>
            </div>

            {/* Right Panel: Generator and Output */}
            <div className="md:col-span-2 bg-white p-6 rounded-lg border border-slate-200">
                <h3 className="text-xl font-bold text-slate-800">{title}</h3>
                <p className="text-slate-500 text-sm mt-2 mb-6">{description}</p>
                
                {!draftText && !error && (
                    <button
                        onClick={handleGenerateDraft}
                        disabled={isLoading || selectedPoints.size === 0}
                        className="w-full flex items-center justify-center gap-3 px-6 py-3 bg-blue-600 text-white font-bold rounded-lg shadow-md hover:bg-blue-700 disabled:bg-slate-400 transition-colors"
                    >
                        {isLoading ? (
                            <>
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                <span>Generando Borrador...</span>
                            </>
                        ) : (
                            <>
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                                <span>{buttonText}</span>
                            </>
                        )}
                    </button>
                )}

                {selectedPoints.size === 0 && !draftText && <p className="text-xs text-center text-red-600 mt-2">Debe seleccionar al menos un hallazgo para generar un borrador.</p>}
                
                {error && (
                    <div className="mt-4 p-3 text-sm text-red-800 bg-red-100 rounded-lg border border-red-500 text-center" role="alert">
                        <span className="font-bold">Error:</span> {error}
                        <button onClick={handleGenerateDraft} className="ml-4 font-bold underline hover:text-red-600">
                            Reintentar
                        </button>
                    </div>
                )}
                
                <div className="mt-6 relative">
                     <label htmlFor="draft-output" className="text-sm font-bold text-slate-700 mb-2 block">
                        {draftText ? "Borrador Generado" : "El borrador del documento aparecerá aquí..."}
                     </label>
                    <textarea
                        id="draft-output"
                        name="draft-output"
                        readOnly
                        value={draftText || (isLoading ? 'Generando...' : '')}
                        placeholder="El borrador del documento aparecerá aquí..."
                        rows={20}
                        className="w-full p-4 bg-slate-100 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 text-sm font-mono whitespace-pre-wrap"
                    />
                    {draftText && (
                        <div className="absolute top-9 right-2 flex gap-2">
                             <button
                                onClick={handleCopy}
                                className="px-3 py-1 text-xs font-semibold rounded-md bg-slate-200 text-slate-700 hover:bg-slate-300"
                            >
                                {isCopied ? 'Copiado!' : 'Copiar'}
                            </button>
                            <button
                                onClick={handleExportDraft}
                                disabled={isExporting}
                                className="px-3 py-1 text-xs font-semibold rounded-md bg-blue-100 text-blue-700 hover:bg-blue-200 disabled:bg-slate-200 disabled:text-slate-500 transition-colors"
                            >
                                {isExporting ? 'Exportando...' : 'Exportar (.docx)'}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DraftingAssistantTab;