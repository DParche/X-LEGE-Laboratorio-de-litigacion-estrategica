import React, { useState, useEffect, useRef, memo } from 'react';
import type { Agent, AgentStatus } from '../types';
import { useAnalysis } from '../context/AnalysisContext';
import HelpButton from './HelpButton';

const multiAgentAnalysts: Agent[] = [
  {
    id: 'web_research',
    name: 'Investigador Web IA',
    description: 'Busca jurisprudencia y doctrina actualizada en la web.',
    icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>,
  },
  {
    id: 'narrative',
    name: 'Deconstructor Narrativo',
    description: 'Deconstruye la narrativa del fallo y el perfil del juez.',
    icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.523 5.754 19 7.5 19s3.332-.477 4.5-1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.523 18.246 19 16.5 19s-3.332-.477-4.5-1.253" /></svg>,
  },
  {
    id: 'logic',
    name: 'Auditor de Lógica',
    description: 'Busca falacias, inconsistencias y contradicciones formales.',
    icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.874 5.126A2 2 0 016.868 4h10.264a2 2 0 011.994 1.126l4 8a2 2 0 010 1.748l-4 8A2 2 0 0117.132 20H6.868a2 2 0 01-1.994-1.126l-4-8a2 2 0 010-1.748l4-8z" /><path d="M5 12h14" /></svg>,
  },
   {
    id: 'evidence',
    name: 'Auditor Forense de Pruebas',
    description: 'Contrasta los hechos declarados con el material probatorio.',
    icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 10L7 7" /></svg>,
  },
  {
    id: 'law',
    name: 'Investigador Jurisprudencial',
    description: 'Verifica la aplicación de la norma y busca precedentes.',
    icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>,
  },
  {
    id: 'iterator',
    name: 'Analista Iterativo',
    description: 'Busca hallazgos adicionales en pases subsecuentes (paginación).',
    icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h5M20 20v-5h-5" /><path d="M4 9a9 9 0 0114.65-4.65l-2.15 2.15a5 5 0 00-8.35 4.35" /><path d="M20 15a9 9 0 01-14.65 4.65l2.15-2.15a5 5 0 008.35-4.35" /></svg>,
  },
  {
    id: 'fracture',
    name: 'Analista de Punto de Fractura',
    description: 'Ejecuta un análisis ofensivo para encontrar la vulnerabilidad sistémica.',
    icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>,
  },
  {
    id: 'shielding',
    name: 'Estratega de Blindaje Jurisprudencial',
    description: 'Anticipa contra-argumentos y encuentra precedentes para neutralizarlos.',
    icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>,
  },
  {
    id: 'coherence',
    name: 'Agente de Coherencia Probatoria',
    description: 'Compara afirmaciones del documento con las pruebas para encontrar contradicciones.',
    icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5l7.5 7.5" /></svg>,
  },
  {
    id: 'synthesizer',
    name: 'Sintetizador Estratégico',
    description: 'Consolida los hallazgos en el informe de autopsia forense.',
    icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 4a2 2 0 114 0v1a1 1 0 001 1h3a1 1 0 011 1v3a1 1 0 01-1 1h-1a2 2 0 100 4h1a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1v-1a2 2 0 10-4 0v1a1 1 0 01-1 1H7a1 1 0 01-1-1v-3a1 1 0 00-1-1H4a2 2 0 110-4h1a1 1 0 001-1V7a1 1 0 011-1h3a1 1 0 001-1V4z" /></svg>,
  },
];

const StatusIndicator: React.FC<{ status: AgentStatus }> = memo(({ status }) => {
  const styles: Record<AgentStatus, { bg: string; text: string; label: string }> = {
    PENDIENTE: { bg: 'bg-slate-200', text: 'text-slate-600', label: 'Pendiente' },
    TRABAJANDO: { bg: 'bg-blue-500 animate-pulse', text: 'text-white', label: 'Trabajando' },
    COMPLETADO: { bg: 'bg-green-500', text: 'text-white', label: 'Completado' },
    FALLO: { bg: 'bg-red-500', text: 'text-white', label: 'Fallo' },
  };
  const current = styles[status];
  return (
    <span className={`px-2 py-1 text-xs font-bold rounded-full ${current.bg} ${current.text} transition-colors duration-300`}>
      {current.label}
    </span>
  );
});

interface AgentCardProps {
    agent: Agent;
    status: AgentStatus;
}

const AgentCard: React.FC<AgentCardProps> = memo(({ agent, status }) => {
    const statusColors: Record<AgentStatus, string> = {
        PENDIENTE: 'border-slate-300 bg-slate-100',
        TRABAJANDO: 'border-transparent bg-blue-50 animate-pulse-border',
        COMPLETADO: 'border-green-500 bg-green-50',
        FALLO: 'border-red-500 bg-red-50',
    };

    return (
        <div className={`p-4 rounded-lg border-2 ${statusColors[status]} flex items-center space-x-4 transition-all duration-500`}>
            <div className={`flex-shrink-0 ${status === 'TRABAJANDO' ? 'text-blue-500' : 'text-blue-600'}`}>{agent.icon}</div>
            <div className="flex-1 min-w-0">
                <h4 className="font-bold text-slate-800 truncate">{agent.name}</h4>
                <p className="text-sm text-slate-500 truncate">{agent.description}</p>
            </div>
            <div className="flex-shrink-0">
                <StatusIndicator status={status} />
            </div>
        </div>
    );
});

const AnalyzingStep: React.FC = () => {
    const { analysisLog } = useAnalysis();
    const [agentStatuses, setAgentStatuses] = useState<Record<string, AgentStatus>>({});
    const [lastLogMessage, setLastLogMessage] = useState('');
    const logRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const newStatuses: Record<string, AgentStatus> = {};
        
        analysisLog.forEach(entry => {
            if (entry.agentId && entry.status) {
                newStatuses[entry.agentId] = entry.status;
            }
        });

        setAgentStatuses(prev => ({...prev, ...newStatuses}));
        
        if (analysisLog.length > 0) {
            setLastLogMessage(analysisLog[analysisLog.length - 1].log);
        }

        if (logRef.current) {
            logRef.current.scrollTop = logRef.current.scrollHeight;
        }
        
    }, [analysisLog]);

    const title = "Ejecutando Autopsia Forense del Caso";
    const subtitle = "Un consorcio de agentes de IA está realizando una disección del caso para exponer cada una de sus debilidades.";

    return (
        <div className="flex flex-col items-center justify-center space-y-6 p-4 sm:p-8 bg-white rounded-lg shadow-2xl animate-fade-in-slow">
             <style>{`
                @keyframes pulse-border {
                    0%, 100% { box-shadow: inset 0 0 0 2px rgba(59, 130, 246, 0.4); }
                    50% { box-shadow: inset 0 0 0 2px rgb(59, 130, 246); }
                }
                .animate-pulse-border {
                    animation: pulse-border 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
                }
                 .animate-fade-in {
                    animation: fadeIn 0.5s ease-in-out;
                }
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                 .animate-fade-in-slow {
                    animation: fadeIn 1s ease-in-out;
                }
                 @keyframes fade-in-up {
                    from { opacity: 0; transform: translateY(20px) scale(0.98); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }
                .animate-fade-in-up {
                    animation: fade-in-up 0.4s ease-out forwards;
                }
            `}</style>
            <div className="text-center">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{title}</h2>
                <p className="mt-2 text-md text-slate-500">{subtitle}</p>
                <div className="flex justify-center mt-4">
                  <HelpButton />
                </div>
            </div>

            <div className="w-full max-w-4xl space-y-4">
                {multiAgentAnalysts.map(agent => (
                    <AgentCard key={agent.id} agent={agent} status={agentStatuses[agent.id] || 'PENDIENTE'} />
                ))}
            </div>

            <div className="w-full max-w-4xl mt-6">
                 <h3 className="text-lg font-semibold text-blue-600 mb-2 text-left">Bitácora de Análisis en Tiempo Real:</h3>
                 <div ref={logRef} className="h-48 bg-slate-900 p-4 rounded-lg border border-slate-700 overflow-y-auto font-mono text-sm space-y-2" aria-live="off">
                     {analysisLog.map((entry, i) => (
                         <p key={i} className="text-gray-300 animate-fade-in whitespace-pre-wrap leading-relaxed">
                            <span className="text-gray-500 mr-2">{`[T+${(i*0.5).toFixed(1)}s]`}</span>
                            {entry.log}
                         </p>
                     ))}
                      {Object.values(agentStatuses).some(s => s === 'TRABAJANDO') && (
                        <div className="flex items-center text-blue-400">
                            <svg className="animate-spin h-4 w-4 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                            <span>Análisis en curso...</span>
                        </div>
                      )}
                 </div>
                 <div aria-live="polite" className="sr-only">
                    {lastLogMessage}
                 </div>
            </div>
        </div>
    );
};

export default AnalyzingStep;
