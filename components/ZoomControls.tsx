import React from 'react';
import { useAnalysis } from '../context/AnalysisContext';

const ZoomControls: React.FC = () => {
    const { zoomLevel, changeZoom, canZoomIn, canZoomOut } = useAnalysis();

    return (
        <div className="fixed bottom-4 right-4 z-[200] flex items-center bg-white/80 backdrop-blur-sm rounded-lg shadow-lg border border-slate-200">
            <button
                onClick={() => changeZoom('out')}
                className="p-2 text-slate-600 hover:bg-slate-200 rounded-l-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Alejar"
                disabled={!canZoomOut}
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" />
                </svg>
            </button>
            <button
                onClick={() => changeZoom('reset')}
                className="px-3 py-2 text-sm font-bold text-slate-700 border-x border-slate-200 hover:bg-slate-200 transition-colors"
                aria-label="Restablecer zoom al 100%"
            >
                {Math.round(zoomLevel * 100)}%
            </button>
            <button
                onClick={() => changeZoom('in')}
                className="p-2 text-slate-600 hover:bg-slate-200 rounded-r-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Acercar"
                disabled={!canZoomIn}
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
            </button>
        </div>
    );
};

export default ZoomControls;