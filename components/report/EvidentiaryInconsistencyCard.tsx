import React, { memo } from 'react';
import type { EvidentiaryInconsistency } from '../../types';
import InfoTooltip from '../InfoTooltip';

const Section: React.FC<{title: string; children: React.ReactNode, icon?: React.ReactNode, titleColor?: string, tooltip?: string}> = ({ title, children, icon, titleColor = 'text-blue-600', tooltip }) => (
    <div className="border-t border-slate-200 pt-4 mt-4 first:mt-0 first:pt-0 first:border-none">
        <h4 className={`font-bold text-sm flex items-center gap-2 mb-2 ${titleColor}`}>
            {icon}
            <span>{title}</span>
            {tooltip && <InfoTooltip text={tooltip} />}
        </h4>
        <div className="text-sm text-slate-600 space-y-2 prose prose-sm max-w-none prose-p:my-1 prose-ul:my-1 prose-li:my-0.5">{children}</div>
    </div>
);

const EvidentiaryInconsistencyCard: React.FC<{ inconsistency: EvidentiaryInconsistency }> = memo(({ inconsistency }) => {
    return (
        <div className="border-l-4 border-purple-500 bg-white rounded-r-lg shadow-lg p-6">
            <div className="mb-4">
                <div className="inline-block px-3 py-1 text-sm font-bold rounded-full bg-purple-100 text-purple-800">
                    Inconsistencia Probatoria
                </div>
            </div>

            <Section title="Afirmación Fáctica en el Documento Principal" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 2a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002 2V8.343a1 1 0 00-.293-.707l-5.343-5.343A1 1 0 009.657 2H4zm0 2h5.657L14 8.343V16H4V4z" clipRule="evenodd" /></svg>} titleColor="text-purple-600">
                <blockquote className="border-l-4 border-slate-300 pl-4 text-slate-500 italic">"{inconsistency.claimInDocument}"</blockquote>
            </Section>

            <Section title="Prueba Contradictoria" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" /></svg>} titleColor="text-purple-600">
                <blockquote className="border-l-4 border-purple-300 pl-4 text-slate-500 italic bg-purple-50 p-2 rounded-r-md">
                    <p>"{inconsistency.contradictoryEvidenceExcerpt}"</p>
                    <footer className="text-xs text-right text-purple-700 font-semibold mt-1">Fuente: {inconsistency.evidenceFileName}</footer>
                </blockquote>
            </Section>

            <Section title="Análisis de la Inconsistencia" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9 5a1.5 1.5 0 013 0v4.5a1.5 1.5 0 01-3 0V5zm1.5 9.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" clipRule="evenodd" /></svg>} titleColor="text-purple-600">
                <p>{inconsistency.analysis}</p>
            </Section>
        </div>
    );
});

export default EvidentiaryInconsistencyCard;
