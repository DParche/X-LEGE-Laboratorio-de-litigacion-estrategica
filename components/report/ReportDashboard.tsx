import React, { memo } from 'react';
import type { AnalysisReport, CaseDocumentType } from '../../types';

const MetricCard: React.FC<{label: string, value: string | number, colorClass: string}> = memo(({label, value, colorClass}) => (
    <div className="bg-white p-4 rounded-lg shadow-md border border-slate-200">
        <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider">{label}</h4>
        <p className={`text-3xl font-extrabold ${colorClass}`}>{value}</p>
    </div>
));

interface ReportDashboardProps {
    report: AnalysisReport;
    docType: CaseDocumentType;
}

const ReportDashboard: React.FC<ReportDashboardProps> = memo(({ report, docType }) => {
    const docTypeLabels: Record<CaseDocumentType, string> = {
        'RULING': 'Fallo / Sentencia',
        'LAWSUIT': 'Demanda',
        'ANSWER': 'Contestación',
        'OTHER': 'Otro Documento'
    };

    return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12 text-center">
            <MetricCard label="Documento" value={docTypeLabels[docType]} colorClass="text-slate-800" />
            <MetricCard label="Total Hallazgos" value={report.criticalPoints.length} colorClass="text-blue-600" />
            <MetricCard label="Teorías Alt." value={report.alternativeTheories.length} colorClass="text-sky-500" />
            <MetricCard label="Actores Clave" value={report.narrativeAnalysis.stakeholderAnalysis.length} colorClass="text-violet-500" />
        </div>
    );
});

export default ReportDashboard;
