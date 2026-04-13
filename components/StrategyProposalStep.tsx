

import React, { memo } from 'react';
import type { LegalActionProposal, CaseDocumentType } from '../types';
import Card from './Card';
import HelpButton from './HelpButton';

interface StrategyProposalStepProps {
    proposals: LegalActionProposal[];
    onSelect: (docType: CaseDocumentType) => void;
    onBack: () => void;
}

const StrategyProposalStep: React.FC<StrategyProposalStepProps> = ({ proposals, onSelect, onBack }) => {
    if (proposals.length === 0) {
        return (
             <div className="text-center p-8 bg-white rounded-lg shadow-md">
                <h2 className="text-xl font-bold text-slate-800">Cargando Propuestas...</h2>
                <p className="text-slate-500 mt-2">Un momento mientras la IA analiza la situación.</p>
                <svg className="animate-spin h-8 w-8 text-blue-600 mx-auto mt-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
            </div>
        );
    }
    
    return (
        <div className="space-y-8 animate-fade-in">
             <div className="flex justify-between items-center">
                <button onClick={onBack} className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                    Volver a la narración
                </button>
                <HelpButton />
            </div>

            <Card
                title="Consejo de Guerra: Propuestas Estratégicas"
                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>}
            >
                <p className="text-slate-500 text-sm mb-6">
                    La IA ha analizado la narración y propone las siguientes acciones legales. Revise las ventajas y riesgos de cada una y seleccione el curso de acción que considere más adecuado para iniciar el análisis detallado.
                </p>

                <div className="space-y-6">
                    {proposals.map((proposal, index) => (
                        <div key={index} className="p-6 bg-white rounded-lg border border-slate-200 shadow-md">
                            <h3 className="text-xl font-bold text-slate-800 mb-2">{proposal.titulo}</h3>
                            <p className="text-slate-500 text-sm mb-4">{proposal.descripcion}</p>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                <div className="bg-green-50 p-3 rounded-md border-l-4 border-green-500">
                                    <h4 className="font-bold text-green-800 mb-2">Ventajas</h4>
                                    <ul className="list-disc list-inside space-y-1 text-slate-700">
                                        {proposal.ventajas.map((pro, i) => <li key={i}>{pro}</li>)}
                                    </ul>
                                </div>
                                <div className="bg-red-50 p-3 rounded-md border-l-4 border-red-500">
                                    <h4 className="font-bold text-red-800 mb-2">Riesgos</h4>
                                    <ul className="list-disc list-inside space-y-1 text-slate-700">
                                         {proposal.riesgos.map((con, i) => <li key={i}>{con}</li>)}
                                    </ul>
                                </div>
                            </div>
                            
                            <div className="mt-6 text-right">
                                <button
                                    onClick={() => onSelect(proposal.tipo_documento_sugerido)}
                                    className="inline-flex items-center gap-2 px-6 py-2 bg-blue-600 text-white font-bold rounded-md shadow-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 transition-all transform hover:scale-105"
                                >
                                    <span>Proceder con esta Estrategia</span>
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </Card>
        </div>
    );
};

export default memo(StrategyProposalStep);