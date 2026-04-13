
import React from 'react';

const InfoTooltip: React.FC<{ text: string }> = ({ text }) => (
    <div className="relative inline-block ml-2 group align-middle">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-slate-500 cursor-help" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
        </svg>
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-72 p-3 text-xs text-slate-700 bg-white border border-slate-200 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 pointer-events-none shadow-lg">
            {text}
        </div>
    </div>
);

export default InfoTooltip;
