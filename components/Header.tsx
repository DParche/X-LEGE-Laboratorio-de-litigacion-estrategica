import React, { memo } from 'react';
import { useAnalysis } from '../context/AnalysisContext';

const Header: React.FC = () => {
  const { toggleManual, fullReset, currentScreen } = useAnalysis();
  
  return (
    <header className="bg-white shadow-md border-b border-slate-200 sticky top-0 z-30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
                <div className="bg-blue-600 p-3 rounded-lg shadow-md">
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z" />
                   </svg>
                </div>
                <div className="text-center sm:text-left">
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">EX LEGE</h1>
                    <p className="text-sm text-slate-500">Laboratorio de Litigación Estratégica</p>
                </div>
                 {currentScreen !== 'analyzing' && currentScreen !== 'entry' && (
                  <button
                    onClick={fullReset}
                    className="ml-6 hidden sm:flex items-center gap-2 px-4 py-2 text-sm font-semibold text-blue-600 bg-blue-100 rounded-lg hover:bg-blue-200 transition-colors"
                    aria-label="Iniciar un nuevo análisis y borrar la memoria estratégica"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h5M20 20v-5h-5" /><path d="M4 9a9 9 0 0114.65-4.65l-2.15 2.15a5 5 0 00-8.35 4.35" /><path d="M20 15a9 9 0 01-14.65 4.65l2.15-2.15a5 5 0 008.35-4.35" /></svg>
                    Nuevo Análisis
                  </button>
                )}
            </div>
            <div className="flex items-center gap-6">
                <div className="hidden lg:flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-600">Equipo Legal:</span>
                    <div className="flex -space-x-2 overflow-hidden" title="Equipo: Dr. A. Vargas, Dra. L. Mendoza, +2">
                        <div className="inline-block h-8 w-8 rounded-full ring-2 ring-white bg-blue-200 flex items-center justify-center text-xs font-bold text-blue-800" >AV</div>
                        <div className="inline-block h-8 w-8 rounded-full ring-2 ring-white bg-teal-200 flex items-center justify-center text-xs font-bold text-teal-800">LM</div>
                        <div className="h-8 w-8 rounded-full ring-2 ring-white bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600">+2</div>
                    </div>
                </div>
                <button
                  onClick={() => toggleManual(true)}
                  className="hidden sm:flex items-center gap-2 px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  Manual de Usuario
                </button>
            </div>
        </div>
      </div>
    </header>
  );
};

export default memo(Header);