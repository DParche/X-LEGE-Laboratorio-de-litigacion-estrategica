import React from 'react';
import type { ComparativeAnalysisReport, ComparativeFinding } from '../types';
import PageLoader from './PageLoader';

interface FinalValidationReportModalProps {
    report: ComparativeAnalysisReport | null;
    isLoading: boolean;
    error: string | null;
    onClose: () => void;
}

const ReportSection: React.FC<{ title: string; findings: Omit<ComparativeFinding, 'id'>[]; icon: React.ReactNode; isAlert?: boolean; emptyText: string }> = ({ title, findings, icon, isAlert = false, emptyText }) => {
    const cardColor = isAlert ? 'bg-amber-50 border-amber-400' : 'bg-slate-50 border-slate-200';
    const titleColor = isAlert ? 'text-amber-800' : 'text-slate-800';

    return (
        <div className={`p-4 rounded-lg border ${cardColor}`}>
            <h4 className={`font-bold text-lg flex items-center gap-2 mb-3 ${titleColor}`}>{icon} {title}</h4>
            {findings.length > 0 ? (
                <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                    {findings.map((finding, index) => (
                        <div key={index} className="p-3 bg-white rounded border border-slate-200 text-xs">
                            {finding.claimInDocA && <p><strong className="font-semibold text-slate-500">Argumento Original:</strong> <em className="text-slate-600">"{finding.claimInDocA}"</em></p>}
                            {finding.claimInDocB && <p className="mt-1"><strong className="font-semibold text-slate-500">Respuesta en Borrador:</strong> <em className="text-slate-600">"{finding.claimInDocB}"</em></p>}
                            <p className="mt-2 pt-1 border-t border-slate-200"><strong className="font-semibold text-slate-800">Análisis IA:</strong> {finding.analysis}</p>
                        </div>
                    ))}
                </div>
            ) : (
                <p className="text-sm text-slate-500 italic px-2">{emptyText}</p>
            )}
        </div>
    );
};


const FinalValidationReportModal: React.FC<FinalValidationReportModalProps> = ({ report, isLoading, error, onClose }) => {
    return (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4 backdrop-blur-sm" aria-modal="true">
            <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col">
                <div className="flex justify-between items-center mb-4 flex-shrink-0 border-b border-slate-300 pb-4">
                    <h3 className="text-xl font-bold text-slate-800">Informe de Control de Calidad Final</h3>
                    <button onClick={onClose} className="p-2 rounded-full text-slate-500 hover:bg-slate-200">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>
                <div className="flex-grow overflow-y-auto pr-4 -mr-4">
                    {isLoading && <PageLoader />}
                    {error && <div className="p-4 text-red-700 bg-red-100 rounded-md">{error}</div>}
                    {report && (
                        <div className="space-y-4">
                            <ReportSection
                                title="ALERTA: Argumentos del Doc. Original SIN Respuesta"
                                findings={report.unansweredArguments}
                                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>}
                                isAlert={true}
                                emptyText="¡Excelente! Todos los argumentos del documento original fueron abordados en el borrador final."
                            />
                            <ReportSection
                                title="Hechos Coincidentes / Argumentos Abordados"
                                findings={report.agreedFacts}
                                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                                emptyText="No se encontraron coincidencias claras."
                            />
                            <ReportSection
                                title="Discrepancias Identificadas"
                                findings={report.disputedFacts}
                                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" /></svg>}
                                emptyText="No se encontraron discrepancias entre los documentos."
                            />
                        </div>
                    )}
                </div>
                 <div className="mt-6 flex justify-end flex-shrink-0">
                      <button onClick={onClose} className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-md">Cerrar</button>
                  </div>
            </div>
        </div>
    );
};

export default FinalValidationReportModal;