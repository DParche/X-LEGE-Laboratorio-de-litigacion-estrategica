import React, { memo } from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-100 text-slate-800 mt-16 border-t border-slate-200">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center p-6 border border-amber-400 bg-amber-50 rounded-lg">
            <h3 className="font-bold text-lg text-amber-800 mb-2">Descargo de Responsabilidad Profesional</h3>
            <p className="text-sm text-amber-700">
                Esta es una herramienta de análisis estratégico diseñada para <strong>asistir a profesionales del derecho</strong>. No constituye asesoría legal ni reemplaza el juicio, la experiencia y la debida diligencia de un abogado.
                La información generada por la IA es un punto de partida para la investigación y puede contener errores, omisiones o interpretaciones que requieran validación profesional.
                El abogado litigante es el único responsable del contenido, la estrategia y la presentación de cualquier recurso o documento legal.
            </p>
        </div>
        <div className="text-center text-slate-500 text-sm mt-6">
            <p>&copy; {new Date().getFullYear()} Análisis Estratégico de Casos. Una herramienta para la litigación estratégica.</p>
        </div>
      </div>
    </footer>
  );
};

export default memo(Footer);