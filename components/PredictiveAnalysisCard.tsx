import React, { memo } from 'react';
import type { PredictiveAnalysis } from '../types';
import InfoTooltip from './InfoTooltip';

const SuccessProbabilityMeter: React.FC<{ probability: number }> = memo(({ probability }) => {
    const getMeterColor = (p: number) => {
        if (p < 40) return 'bg-red-500';
        if (p < 70) return 'bg-amber-500';
        return 'bg-green-500';
    };

    const colorClass = getMeterColor(probability);

    return (
        <div className="w-full">
            <div className="flex justify-between text-xs font-bold text-slate-500 mb-1">
                <span>Baja</span>
                <span>Media</span>
                <span>Alta</span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-4">
                <div
                    className={`h-4 rounded-full ${colorClass} transition-all duration-1000 ease-out`}
                    style={{ width: `${probability}%` }}
                ></div>
            </div>
             <div className="text-center mt-2">
                <span className="text-2xl font-extrabold text-slate-800">{probability}%</span>
                <p className="text-sm text-slate-500">Probabilidad de Éxito del Recurso</p>
            </div>
        </div>
    );
});

const PredictiveAnalysisCard: React.FC<{ analysis: PredictiveAnalysis }> = ({ analysis }) => {
    return (
        <div className="bg-gradient-to-br from-white to-slate-50 border border-blue-500/30 rounded-xl shadow-2xl shadow-blue-500/10 overflow-hidden">
            <div className="p-6">
                <div className="flex items-center space-x-3 mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                    <h3 className="text-xl font-bold text-slate-800 flex items-center">
                        Análisis Predictivo
                        <InfoTooltip text="Esta es una estimación generada por la IA, basada en la cantidad y tipo de vulnerabilidades encontradas. No constituye una garantía de resultado, sino un indicador para guiar su estrategia." />
                    </h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-1 flex flex-col items-center justify-center p-4 bg-slate-100 rounded-lg">
                       <SuccessProbabilityMeter probability={analysis.estimatedSuccessProbability} />
                    </div>
                    <div className="md:col-span-2 space-y-4">
                        <div>
                            <h4 className="font-bold text-blue-700 mb-2">Puntos de Fricción Clave</h4>
                            <div className="space-y-2">
                                {analysis.keyFrictionPoints.map(point => (
                                    <div key={point.criticalPointId} className="p-3 bg-blue-50 border-l-4 border-blue-400 rounded-r-md">
                                        <p className="font-semibold text-sm text-slate-800">{point.criticalPointType}</p>
                                        <p className="text-xs text-slate-500">{point.reason}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                         <div>
                            <h4 className="font-bold text-green-700 mb-2">Recomendación Estratégica Proactiva</h4>
                            <p className="text-sm text-slate-600 bg-green-50 p-3 rounded-md border border-green-200">{analysis.strategicRecommendation}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default memo(PredictiveAnalysisCard);