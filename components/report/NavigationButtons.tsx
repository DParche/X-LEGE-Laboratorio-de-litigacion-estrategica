import React from 'react';

interface NavigationButtonsProps {
    onBack?: () => void;
    onContinue?: () => void;
    backText?: string;
    continueText?: string;
    showContinue?: boolean;
}

const NavigationButtons: React.FC<NavigationButtonsProps> = ({ onBack, onContinue, backText, continueText, showContinue = true }) => (
    <div className="mt-8 pt-6 border-t border-slate-300 flex justify-between items-center">
        <div>
            {onBack && backText && (
                <button
                    onClick={onBack}
                    className="flex items-center gap-2 px-6 py-2 bg-slate-200 text-slate-700 font-bold rounded-lg hover:bg-slate-300 transition-colors"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                    {backText}
                </button>
            )}
        </div>
        <div>
            {onContinue && continueText && showContinue && (
                 <button
                    onClick={onContinue}
                    className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white font-bold rounded-lg shadow-md hover:bg-blue-700 transition-colors"
                >
                    {continueText}
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                </button>
            )}
        </div>
    </div>
);

export default NavigationButtons;
