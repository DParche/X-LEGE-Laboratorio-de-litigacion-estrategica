import React, { useState, useMemo } from 'react';
import type { FullAnalysisResult, Annotation, PredictiveAnalysis } from '../../types';
import ReportDashboard from './ReportDashboard';
import NarrativeAnalysisCard from '../NarrativeAnalysisCard';
import AlternativeTheoriesCard from '../AlternativeTheoriesCard';
import PredictiveAnalysisCard from '../PredictiveAnalysisCard';
import GroundingSourcesCard from './GroundingSourcesCard';
import EvidentiaryInconsistencyCard from './EvidentiaryInconsistencyCard';
import CriticalPointCard from './CriticalPointCard';
import HelpButton from '../HelpButton';

interface ReportReviewTabProps {
    fullResult: FullAnalysisResult;
    annotations: Record<string, Annotation[]>;
    addAnnotation: (criticalPointId: string, text: string, author?: string) => void;
    onOpenTimeline: () => void;
}

const ReportReviewTab: React.FC<ReportReviewTabProps> = ({ fullResult, annotations, addAnnotation, onOpenTimeline }) => {
    const [activeFilter, setActiveFilter] = useState<string>('Todos');
    
    const report = fullResult.report;

    const predictiveAnalysis = useMemo<PredictiveAnalysis | null>(() => {
        if (!report.criticalPoints || report.criticalPoints.length === 0) return null;
        
        let score = 50; // Base score
        const proceduralVices = report.criticalPoints.filter(p => p.type.toLowerCase().includes('procesal')).length;
        const evidenceVices = report.criticalPoints.filter(p => p.type.toLowerCase().includes('prueba')).length;
        const lawVices = report.criticalPoints.filter(p => p.type.toLowerCase().includes('ley')).length;
        
        score += proceduralVices * 10;
        score += evidenceVices * 5;
        score += lawVices * 7;
        score = Math.min(95, Math.max(20, score));

        const keyFrictionPoints = report.criticalPoints.slice(0, 3).map(p => ({
            criticalPointId: p.id,
            criticalPointType: p.type,
            reason: "Este hallazgo representa una clara violación de la norma y tiene un alto potencial de ser atendido en una instancia superior."
        }));

        const strategicRecommendation = proceduralVices > 1 
            ? "La estrategia recomendada es centrar el recurso en los vicios de procedimiento, ya que son los que tienen mayor probabilidad de generar una nulidad. Los demás hallazgos deben usarse como argumentos subsidiarios."
            : "La estrategia recomendada es construir un argumento sólido basado en la incorrecta valoración probatoria y la errónea aplicación de la ley. Es crucial demostrar cómo estos errores llevaron a una conclusión injusta.";

        return { estimatedSuccessProbability: score, keyFrictionPoints, strategicRecommendation };
    }, [report.criticalPoints]);

    const filterCategories: Array<[string, number]> = useMemo(() => {
        const mainCategories = new Map<string, number>();
        report.criticalPoints.forEach(cp => {
            const mainCategory = cp.type.split(':')[0].trim();
            mainCategories.set(mainCategory, (mainCategories.get(mainCategory) || 0) + 1);
        });
        const sortedCategories = Array.from(mainCategories.entries()).sort((a, b) => a[0].localeCompare(b[0]));
        return [['Todos', report.criticalPoints.length], ...sortedCategories];
    }, [report.criticalPoints]);

    const filteredCriticalPoints = useMemo(() => {
        if (activeFilter === 'Todos') return report.criticalPoints;
        return report.criticalPoints.filter(cp => cp.type.startsWith(activeFilter));
    }, [report.criticalPoints, activeFilter]);

    return (
        <div className="space-y-12 animate-fade-in">
            <ReportDashboard report={report} docType={fullResult.documentType} />

            <div className="text-center">
                <div className="flex items-center justify-center gap-4">
                   <h2 className="text-3xl font-extrabold text-slate-900">Centro de Mando Estratégico</h2>
                   <HelpButton />
                </div>
                <p className="mt-2 text-lg text-slate-500">Analice los hallazgos y construya su próximo movimiento.</p>
                 <div className="mt-6">
                    <button 
                        onClick={onOpenTimeline} 
                        className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 text-slate-700 font-semibold rounded-lg hover:bg-slate-100 shadow-sm transition-colors"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                        Visualizar Línea de Tiempo del Caso
                    </button>
                </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-inner relative border border-slate-200">
                <h3 className="text-xl font-bold text-slate-800 mb-2">Resumen Estratégico del Caso</h3>
                <p className="text-slate-600 pr-12">{report.caseOverview}</p>
            </div>

            {predictiveAnalysis && <PredictiveAnalysisCard analysis={predictiveAnalysis} />}
            {report.narrativeAnalysis && <NarrativeAnalysisCard analysis={report.narrativeAnalysis} />}
            {report.alternativeTheories && report.alternativeTheories.length > 0 && (
                <AlternativeTheoriesCard theories={report.alternativeTheories} />
            )}
            {report.groundingSources && report.groundingSources.length > 0 && (
                <GroundingSourcesCard sources={report.groundingSources} />
            )}
            
            {report.evidentiaryInconsistencies && report.evidentiaryInconsistencies.length > 0 && (
                <div>
                     <div className="flex justify-center items-center gap-4 mb-6 text-center">
                        <h3 className="text-2xl font-bold text-slate-800">Inconsistencias Probatorias Detectadas</h3>
                    </div>
                    <div className="space-y-6">
                        {report.evidentiaryInconsistencies.map(inc => (
                            <EvidentiaryInconsistencyCard key={inc.id} inconsistency={inc} />
                        ))}
                    </div>
                </div>
            )}

             <div>
                <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mb-6 text-center">
                    <h3 className="text-2xl font-bold text-slate-800">Inventario Forense Exhaustivo: Hallazgos y Vulnerabilidades</h3>
                </div>
                {report.criticalPoints.length > 0 ? (
                    <>
                        <div className="bg-white p-4 rounded-lg shadow-inner border border-slate-200 mb-6">
                            <h4 className="font-bold text-slate-800 mb-3 text-sm">Filtrar Hallazgos por Categoría</h4>
                            <div className="flex flex-wrap gap-2">
                                {filterCategories.map(([category, count]) => (
                                    <button
                                        key={category}
                                        onClick={() => setActiveFilter(category)}
                                        className={`px-3 py-1.5 text-sm font-semibold rounded-full transition-colors duration-200 flex items-center gap-2 ${
                                            activeFilter === category
                                                ? 'bg-blue-600 text-white shadow-md'
                                                : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                                        }`}
                                    >
                                        {category}
                                        <span className={`text-xs font-bold rounded-full px-2 py-0.5 ${
                                            activeFilter === category ? 'bg-white/20' : 'bg-slate-300'
                                        }`}>
                                            {count}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>
                        {filteredCriticalPoints.length > 0 ? (
                            <div className="space-y-6">
                                {filteredCriticalPoints.map(cp => (
                                    <CriticalPointCard 
                                      key={cp.id} 
                                      criticalPoint={cp}
                                      allEvidence={fullResult.allAttachments.filter(f => !f.isPrimary)}
                                      annotations={annotations[cp.id] || []}
                                      onAddAnnotation={(text) => addAnnotation(cp.id, text)}
                                    />
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-10 px-6 bg-slate-100 rounded-lg">
                                <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                                <h3 className="mt-2 text-sm font-medium text-slate-700">Sin Resultados para el Filtro</h3>
                                <p className="mt-1 text-sm text-slate-500">No hay hallazgos que coincidan con la categoría "{activeFilter}". Pruebe con otro filtro o seleccione "Todos".</p>
                            </div>
                        )}
                    </>
                 ) : (
                    <div className="text-center py-10 px-6 bg-slate-100 rounded-lg">
                        <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        <h3 className="mt-2 text-sm font-medium text-slate-700">Análisis Técnico Sin Novedades</h3>
                        <p className="mt-1 text-sm text-slate-500">La IA no identificó puntos críticos claros en este documento, pero el análisis narrativo puede ofrecer otras vías estratégicas.</p>
                    </div>
                 )}
            </div>
        </div>
    );
};

export default ReportReviewTab;