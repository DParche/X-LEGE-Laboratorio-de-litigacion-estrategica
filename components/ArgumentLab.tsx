import React, { useState } from 'react';
import type { FullAnalysisResult, ArgumentAnalysis } from '../types';
import { stressTestArgument } from '../services/geminiService';
import Card from './Card';
import InfoTooltip from './InfoTooltip';

const LoadingSpinner: React.FC<{ message: string }> = ({ message }) => (
    <div className="flex items-center justify-center space-x-3 p-4 my-4">
        <svg className="animate-spin h-6 w-6 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <p className="text-md font-medium text-slate-600">{message}</p>
    </div>
);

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
                    <h3 className="text-lg font-bold text-slate-800">Análisis de Solidez del Argumento</h3>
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

interface ArgumentLabProps {
    fullResult: FullAnalysisResult;
}

const ArgumentLab: React.FC<ArgumentLabProps> = ({ fullResult }) => {
    const [userArgument, setUserArgument] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [analysisResult, setAnalysisResult] = useState<ArgumentAnalysis | null>(null);

    const handleAnalyze = async () => {
        if (!userArgument.trim()) {
            setError('Por favor, ingrese un argumento para analizar.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setAnalysisResult(null);

        try {
            const result = await stressTestArgument(userArgument, fullResult);
            setAnalysisResult(result);
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Ocurrió un error inesperado.';
            setError(message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card
            title={
                <span className="flex items-center">
                    Laboratorio de Argumentación
                    <InfoTooltip text="Ponga a prueba sus propios argumentos. La IA los analizará en el contexto del caso, evaluará su solidez, anticipará contra-argumentos y sugerirá mejoras." />
                </span>
            }
            icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
        >
            <p className="text-sm text-slate-500 mb-4">
                Esta es su sala de guerra personal. Escriba un argumento, una tesis o una línea de defensa y sométala a un riguroso "stress test" por parte de un magistrado de IA.
            </p>

            <div className="space-y-4">
                <textarea
                    id="argument-lab-input"
                    name="argument-lab-input"
                    value={userArgument}
                    onChange={(e) => setUserArgument(e.target.value)}
                    placeholder="Ej: 'La decisión del a quo incurre en un error de hecho al ignorar la prueba documental obrante a folio 23, que demuestra fehacientemente el pago de la obligación...'"
                    rows={8}
                    className="w-full p-3 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 text-base"
                    disabled={isLoading}
                />
                <div className="text-center">
                    <button
                        onClick={handleAnalyze}
                        disabled={isLoading || !userArgument.trim()}
                        className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 bg-blue-600 text-white font-bold rounded-lg shadow-md hover:bg-blue-700 disabled:bg-slate-400 transition-colors"
                    >
                        {isLoading ? (
                            'Analizando...'
                        ) : (
                            <>
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A11.953 11.953 0 0112 13.5c-2.998 0-5.74 1.1-7.843 2.918m15.686 0A8.959 8.959 0 0121 12c0-3.182-1.225-6.075-3.21-8.22" /></svg>
                                Someter a Stress Test
                            </>
                        )}
                    </button>
                </div>
            </div>

            {isLoading && <LoadingSpinner message="Sometiendo argumento a 'stress test'..." />}
            
            {error && (
                <div className="mt-4 p-3 text-sm text-red-800 bg-red-100 rounded-lg border border-red-500" role="alert">
                    <span className="font-bold">Error de Análisis:</span> {error}
                </div>
            )}
            
            {analysisResult && <ArgumentAnalysisDisplay analysis={analysisResult} />}

        </Card>
    );
};

export default ArgumentLab;