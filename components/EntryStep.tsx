

import React from 'react';
import type { AppWorkflow } from '../types';
import Card from './Card';
import HelpButton from './HelpButton';

interface EntryStepProps {
    onSelectWorkflow: (workflow: AppWorkflow) => void;
}

const WorkflowOption: React.FC<{
    title: string;
    description: string;
    icon: React.ReactNode;
    onClick: () => void;
}> = ({ title, description, icon, onClick }) => (
    <div
        onClick={onClick}
        className="bg-white p-6 rounded-xl border-2 border-slate-200 hover:border-blue-500 hover:bg-blue-50 cursor-pointer transition-all duration-300 transform hover:scale-105 shadow-lg"
    >
        <div className="flex items-center space-x-4">
            <div className="flex-shrink-0 text-blue-600">{icon}</div>
            <div>
                <h3 className="text-xl font-bold text-slate-900">{title}</h3>
                <p className="text-slate-500 mt-1">{description}</p>
            </div>
        </div>
    </div>
);


const EntryStep: React.FC<EntryStepProps> = ({ onSelectWorkflow }) => {
    return (
        <div className="space-y-12 animate-fade-in-slow">
            <Card
                title="Centro de Comando Estratégico"
                icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>}
            >
                <div className="flex justify-end mb-4">
                  <HelpButton />
                </div>
                <p className="text-slate-600 mb-6">Elija su misión. ¿Va a analizar un documento existente o a construir una nueva estrategia desde cero?</p>

                <div className="space-y-6">
                    <WorkflowOption
                        title="Diseñar Estrategia desde Cero"
                        description="Proporcione la narración de los hechos y la IA propondrá las acciones legales a seguir."
                        icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>}
                        onClick={() => onSelectWorkflow('design')}
                    />
                    <WorkflowOption
                        title="Analizar un Documento Existente"
                        description="Cargue una demanda, contestación o fallo para identificar sus vulnerabilidades."
                        icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
                        onClick={() => onSelectWorkflow('upload')}
                    />
                    <WorkflowOption
                        title="Análisis Comparativo de Documentos"
                        description="Cargue dos documentos (ej. demanda y contestación) para contrastarlos."
                        icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" /></svg>}
                        onClick={() => onSelectWorkflow('comparative')}
                    />
                </div>
            </Card>
        </div>
    );
};

export default EntryStep;