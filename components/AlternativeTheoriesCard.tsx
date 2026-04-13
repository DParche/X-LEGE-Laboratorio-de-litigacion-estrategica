import React, { memo } from 'react';
import type { AlternativeTheory } from '../types';

interface AlternativeTheoriesCardProps {
  theories: AlternativeTheory[];
}

const StrengthIndicator: React.FC<{ strength: 'High' | 'Medium' | 'Low' }> = ({ strength }) => {
    const styles = {
        High: { text: 'text-green-800', bg: 'bg-green-100', label: 'Alta' },
        Medium: { text: 'text-amber-800', bg: 'bg-amber-100', label: 'Media' },
        Low: { text: 'text-red-800', bg: 'bg-red-100', label: 'Baja' },
    };
    const current = styles[strength];
    return (
        <span className={`px-2 py-1 text-xs font-bold rounded-full ${current.bg} ${current.text}`}>
            Fuerza: {current.label}
        </span>
    );
};

const AlternativeTheoriesCard: React.FC<AlternativeTheoriesCardProps> = ({ theories }) => {
    return (
        <div className="bg-gradient-to-br from-white to-slate-50 border border-blue-500/30 rounded-xl shadow-2xl shadow-blue-500/10 overflow-hidden">
            <div className="p-6">
                <div className="flex items-center space-x-3 mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7.014A8.003 8.003 0 0121 10c0 3-1.5 7-6 7a8.003 8.003 0 01-4.943-1.586zM12 11c-1.657 0-3-1.343-3-3s1.343-3 3-3 3 1.343 3 3-1.343 3-3 3z" />
                    </svg>
                    <h3 className="text-xl font-bold text-slate-800">Teorías del Caso Alternativas</h3>
                </div>
                
                <div className="space-y-6">
                    {theories.map((theory, index) => (
                        <div key={index} className="border-t-2 border-blue-200/50 pt-4">
                            <div className="flex justify-between items-start mb-2">
                                <h4 className="text-lg font-bold text-blue-700">{theory.title}</h4>
                                <StrengthIndicator strength={theory.strength} />
                            </div>
                            
                            <div className="pl-4 border-l-2 border-slate-300 space-y-3">
                                <div>
                                    <h5 className="font-semibold text-slate-700">Descripción Narrativa:</h5>
                                    <p className="text-slate-600 text-sm">{theory.description}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default memo(AlternativeTheoriesCard);