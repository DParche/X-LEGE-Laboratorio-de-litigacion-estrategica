import React, { memo } from 'react';
import type { GroundingSource } from '../../types';

const GroundingSourcesCard: React.FC<{ sources: GroundingSource[] }> = memo(({ sources }) => (
    <div className="bg-white p-6 rounded-lg shadow-inner border border-slate-200">
        <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-cyan-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            Fuentes de Investigación Web Utilizadas
        </h3>
        <ul className="space-y-2 max-h-60 overflow-y-auto">
            {sources.map((source, index) => (
                <li key={index} className="text-sm">
                    <a href={source.uri} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline hover:text-blue-800 break-all">
                        {source.title || source.uri}
                    </a>
                </li>
            ))}
        </ul>
    </div>
));

export default GroundingSourcesCard;
