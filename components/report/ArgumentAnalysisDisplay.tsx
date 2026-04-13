import React from 'react';
import type { ArgumentAnalysis } from '../../types';

const SolidityScore: React.FC<{ score: number }> = ({ score }) => {
    const percentage = score * 10;
    const radius = 45;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (percentage / 100) * circumference;

    let colorClass = 'text-green-500';
    if (score < 4) colorClass = 'text-red-500';
    else if (score < 7) colorClass = 'text-amber-500';

    return (
        <div className="relative w-32 h-32 flex-shrink-0">
            <svg className="w-full h-full" viewBox="0 0 100 100">
                <circle className="text-slate-200" strokeWidth="10" stroke="currentColor" fill="transparent" r={radius} cx="50" cy="50" />
                <circle
                    className={colorClass}
                    strokeWidth="10"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="transparent"
                    r={radius}
                    cx="50"
                    cy="50"
                    style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%', transition: 'stroke-dashoffset 0.8s ease-out' }}
                />
            </svg>
            <div className={`absolute inset-0 flex flex-col items-center justify-center font-extrabold ${colorClass}`}>
                <span className="text-4xl">{score}</span>
                <span className="text-xs -mt-1">/ 10</span>
            </div>
        </div>
    );
};

const Section: React.FC<{ title: string; children: React.ReactNode; icon: React.ReactNode }> = ({ title, children, icon }) => (
    <div className="border-t border-slate-200 pt-4 mt-4">
        <h4 className="font-bold text-slate-800 flex items-center gap-2 mb-2">
            {icon}
            {title}
        </h4>
        <div className="text-sm text-slate-600 space-y-2 pl-7">{children}</div>
    </div>
);

const ArgumentAnalysisDisplay: React.FC<{ analysis: ArgumentAnalysis }> = ({ analysis }) => {
    return (
        <div className="mt-6 space-y-6 animate-fade-in">
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 flex flex-col sm:flex-row items-center gap-4">
                <SolidityScore score={analysis.solidityScore} />
                <div>
                    <h3 className="text-lg font-bold text-slate-800">Análisis de Solidez</h3>
                    <p className="text-sm text-slate-600">{analysis.solidityReasoning}</p>
                </div>
            </div>

            <Section title="Contraargumentos de la Oposición" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>}>
                {analysis.identifiedCounterArguments.map((item, index) => (
                    <details key={index} className="bg-white p-3 rounded-md border border-slate-200">
                        <summary className="font-semibold text-slate-700 cursor-pointer">{item.counterArgument}</summary>
                        <div className="mt-2 pt-2 border-t border-slate-200 text-slate-500">
                            <strong className="text-slate-600">Estrategia de Refutación:</strong> {item.rebuttalStrategy}
                        </div>
                    </details>
                ))}
            </Section>

            <Section title="Soporte Jurisprudencial" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-sky-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>}>
                <p className="whitespace-pre-wrap">{analysis.supportiveJurisprudence}</p>
            </Section>

            <Section title="Sugerencias de Pulido Retórico" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-violet-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>}>
                <ul className="list-disc pl-5 space-y-1">
                    {analysis.rhetoricalSuggestions.map((suggestion, index) => (
                        <li key={index}>{suggestion}</li>
                    ))}
                </ul>
            </Section>
        </div>
    );
};

export default ArgumentAnalysisDisplay;
