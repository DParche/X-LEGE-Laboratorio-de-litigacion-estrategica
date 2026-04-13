import React, { memo } from 'react';
import type { NarrativeAnalysis } from '../types';

interface NarrativeAnalysisCardProps {
  analysis: NarrativeAnalysis;
}

const Section: React.FC<{ title: string; children: React.ReactNode; icon: React.ReactNode }> = ({ title, children, icon }) => (
    <div className="border-t border-blue-200/50 pt-4 mt-4">
        <div className="flex items-center text-blue-700 mb-2">
            {icon}
            <h4 className="font-bold ml-2">{title}</h4>
        </div>
        <div className="text-sm text-slate-600 space-y-2 prose prose-sm max-w-none prose-p:my-1">
            {children}
        </div>
    </div>
);

const NarrativeAnalysisCard: React.FC<NarrativeAnalysisCardProps> = ({ analysis }) => {
    return (
        <div className="bg-gradient-to-br from-white to-slate-50 border border-blue-500/30 rounded-xl shadow-2xl shadow-blue-500/10 overflow-hidden">
            <div className="p-6">
                <div className="flex items-center space-x-3 mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.523 5.754 19 7.5 19s3.332-.477 4.5-1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.523 18.246 19 16.5 19s-3.332-.477-4.5-1.253" />
                    </svg>
                    <h3 className="text-xl font-bold text-slate-800">Análisis Narrativo y de Actores</h3>
                </div>

                <Section
                    title="La Historia Inferida del Caso"
                    icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 2a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V4a2 2 0 00-2-2H4zm0 2h12v8H4V4z" clipRule="evenodd" /></svg>}
                >
                    <p>{analysis.inferredStory}</p>
                </Section>
                
                <Section
                    title="Perfil del Decisor (Inferido)"
                    icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M10 3.5a1.5 1.5 0 013 0V4a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-.5a1.5 1.5 0 000 3h.5a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-.5a1.5 1.5 0 00-3 0v.5a1 1 0 01-1 1H6a1 1 0 01-1-1v-3a1 1 0 00-1-1h-.5a1.5 1.5 0 010-3H4a1 1 0 00-1-1V6a1 1 0 011-1h3a1 1 0 001-1v-.5z" /></svg>}
                >
                    <p>{analysis.decisionMakerProfile}</p>
                </Section>

                {analysis.stakeholderAnalysis && analysis.stakeholderAnalysis.length > 0 && (
                    <Section
                        title="Análisis de Actores Clave (Stakeholders)"
                        icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" /></svg>}
                    >
                       <div className="space-y-4">
                           {analysis.stakeholderAnalysis.map((stakeholder, index) => (
                               <div key={index} className="p-3 bg-slate-100 rounded-lg">
                                   <h5 className="font-bold text-slate-700 mb-2">{stakeholder.actor}</h5>
                                   <div className="space-y-2 text-xs">
                                     <p><strong className="text-slate-500 font-semibold">Rol:</strong> {stakeholder.role}</p>
                                     <p><strong className="text-green-700 font-semibold">Intereses Visibles:</strong> {stakeholder.visibleInterests}</p>
                                     <p><strong className="text-amber-700 font-semibold">Intereses Ocultos (Hipótesis):</strong> {stakeholder.hiddenInterests}</p>
                                   </div>
                               </div>
                           ))}
                       </div>
                    </Section>
                )}
            </div>
        </div>
    );
};

export default memo(NarrativeAnalysisCard);