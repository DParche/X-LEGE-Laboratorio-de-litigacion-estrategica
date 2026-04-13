
import React from 'react';

interface DockedPanelProps {
  title: string;
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

const DockedPanel: React.FC<DockedPanelProps> = ({ title, isOpen, onClose, children }) => {
  if (!isOpen) {
    return null;
  }

  return (
      <div 
        className="h-[calc(100vh-8rem)] bg-slate-50 shadow-2xl flex flex-col border border-slate-200 rounded-lg"
        role="dialog"
        aria-modal="true"
        aria-labelledby="panel-title"
      >
        <style>{`
            @keyframes slide-in-right {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            .animate-slide-in-right { animation: slide-in-right 0.3s ease-out forwards; }
        `}</style>
        <header className="flex-shrink-0 bg-white shadow-sm z-10 rounded-t-lg">
          <div className="flex items-center justify-between p-4 border-b border-slate-200">
            <h2 id="panel-title" className="font-bold text-slate-900 text-lg">{title}</h2>
            <button onClick={onClose} className="p-2 rounded-full text-slate-500 hover:text-slate-800 hover:bg-slate-100" aria-label="Cerrar panel">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto min-h-0 animate-slide-in-right">
          {children}
        </div>
      </div>
  );
};

export default DockedPanel;