import React, { memo } from 'react';

interface MetricCardProps {
    label: string;
    value: string | number;
    icon: React.ReactNode;
    colorClass: string;
}

const MetricCard: React.FC<MetricCardProps> = memo(({ label, value, icon, colorClass }) => (
    <div className="bg-white p-4 rounded-lg shadow-md border border-slate-200 flex items-center space-x-3">
        <div className={`p-2 rounded-full ${colorClass.replace('text-', 'bg-').replace('600', '100')}`}>
            <div className={`h-6 w-6 ${colorClass}`}>{icon}</div>
        </div>
        <div>
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">{label}</h4>
            <p className={`text-2xl font-extrabold text-slate-800`}>{value}</p>
        </div>
    </div>
));

interface PerformanceMetricsProps {
    elapsedTime: string;
    processedPages: number;
    humanTimeEstimate: string;
    logicalConnections: string;
    findingsCount: number;
}

const PerformanceMetrics: React.FC<PerformanceMetricsProps> = memo(({
    elapsedTime,
    processedPages,
    humanTimeEstimate,
    logicalConnections,
    findingsCount,
}) => {
    return (
        <div className="w-full max-w-4xl grid grid-cols-2 lg:grid-cols-5 gap-3 mb-6 animate-fade-in-up">
            <MetricCard
                label="Tiempo de Análisis"
                value={elapsedTime}
                icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                colorClass="text-blue-600"
            />
            <MetricCard
                label="Páginas Procesadas"
                value={processedPages}
                icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" /></svg>}
                colorClass="text-indigo-600"
            />
            <MetricCard
                label="Hallazgos"
                value={findingsCount}
                icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M15.042 21.672L13.684 16.6m0 0l-2.51 2.225.569-9.47 5.227 7.917-3.286-.672zM12 2.25V4.5m5.834.166l-1.591 1.591M21.75 12h-2.25m-1.591 5.834l-1.591-1.591M4.5 12H6.75m1.591-5.834l1.591 1.591M5.25 4.5l1.591 1.591" /></svg>}
                colorClass="text-amber-600"
            />
            <MetricCard
                label="Tiempo Humano Est."
                value={humanTimeEstimate}
                icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" /></svg>}
                colorClass="text-green-600"
            />
            <MetricCard
                label="Conexiones Lógicas"
                value={logicalConnections}
                icon={<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M6.75 7.5l3 2.25-3 2.25m4.5 0h3m-9 8.25h13.5A2.25 2.25 0 0021 18V6a2.25 2.25 0 00-2.25-2.25H5.25A2.25 2.25 0 003 6v12a2.25 2.25 0 002.25 2.25z" /></svg>}
                colorClass="text-pink-600"
            />
        </div>
    );
});

export default PerformanceMetrics;