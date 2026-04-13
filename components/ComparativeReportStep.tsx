import React, { memo } from 'react';
import { useAnalysis } from '../context/AnalysisContext';
import type { ComparativeFinding } from '../types';
import Card from './Card';
import PageLoader from './PageLoader';
import HelpButton from './HelpButton';

interface FindingListProps {
    title: string;
    findings: Omit<ComparativeFinding, 'id'>[];
    icon: React.ReactNode;
}

const FindingList: React.FC<FindingListProps> = memo(({ title, findings, icon }) => {
    if (findings.length === 0) {
        return (
            <Card title={<span className="flex items-center gap-2">{icon} {title}</span>}>
                <p className="text-sm text-slate-500 italic">No se encontraron hallazgos en esta categoría.</p>
            </Card>
        );
    }

    return (
        <Card title={<span className="flex items-center gap-2">{icon} {title}</span>}>
            <div className="space-y-4">
                {findings.map((finding, index) => (
                    <div key={index} className="p-4 bg-slate-50 rounded-lg border border-slate-200 text-sm">
                        <div className="mb-2">
                            <p className="font-semibold text-slate-500 text-xs uppercase">Afirmación en Doc. A</p>
                            <blockquote className="border-l-4 border-blue-300 pl-3 mt-1 text-slate-700 italic">"{finding.claimInDocA}"</blockquote>
                        </div>
                        {finding.claimInDocB && (
                            <div className="my-2">
                                <p className="font-semibold text-slate-500 text-xs uppercase">Afirmación en Doc. B</p>
                                <blockquote className="border-l-4 border-slate-300 pl-3 mt-1 text-slate-700 italic">"{finding.claimInDocB}"</blockquote>
                            </div>
                        )}
                         <div className="mt-3 pt-2 border-t border-slate-200">
                            <p className="font-semibold text-slate-800 text-xs uppercase">Análisis IA</p>
                            <p className="text-slate-600 mt-1">{finding.analysis}</p>
                        </div>
                    </div>
                ))}
            </div>
        </Card>
    );
});


const ComparativeReportStep: React.FC = () => {
    const { comparativeAnalysisResult, goBack, fullReset, isLoading } = useAnalysis();

    if (isLoading && !comparativeAnalysisResult) {
        return <PageLoader />;
    }

    if (!comparativeAnalysisResult) {
        return (
            <div className="text-center p-8 bg-white rounded-lg shadow-md">
                <h2 className="text-xl font-bold text-red-700">Error en el Análisis</h2>
                <p className="text-slate-500 mt-2">No se pudo generar el informe comparativo. Por favor, intente de nuevo.</p>
                <button onClick={goBack} className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-md">Volver</button>
            </div>
        );
    }
    
    const { agreedFacts, disputedFacts, unansweredArguments } = comparativeAnalysisResult;

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-extrabold text-slate-900">Informe de Análisis Comparativo</h2>
                <HelpButton />
            </div>

            <FindingList
                title="Hechos Coincidentes"
                findings={agreedFacts}
                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            />
            <FindingList
                title="Hechos en Discrepancia"
                findings={disputedFacts}
                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>}
            />
             <FindingList
                title="Argumentos Sin Respuesta (Doc. A)"
                findings={unansweredArguments}
                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
            />
            
            <div className="mt-12 pt-8 border-t border-slate-300 flex justify-center">
                <button onClick={fullReset} className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white font-bold rounded-lg shadow-lg hover:bg-blue-700">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h5M20 20v-5h-5" /><path d="M4 9a9 9 0 0114.65-4.65l-2.15 2.15a5 5 0 00-8.35 4.35" /><path d="M20 15a9 9 0 01-14.65 4.65l2.15-2.15a5 5 0 008.35-4.35" /></svg>
                    Iniciar Nuevo Análisis
                </button>
            </div>
        </div>
    );
};

export default ComparativeReportStep;
