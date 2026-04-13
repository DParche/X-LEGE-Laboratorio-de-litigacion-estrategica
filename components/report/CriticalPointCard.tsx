import React, { useState, useMemo, memo } from 'react';
import type { CriticalPoint, Attachment, Annotation } from '../../types';
import InfoTooltip from '../InfoTooltip';

const Section: React.FC<{title: string; children: React.ReactNode, icon?: React.ReactNode, titleColor?: string, tooltip?: string}> = ({ title, children, icon, titleColor = 'text-blue-600', tooltip }) => (
    <div className="border-t border-slate-200 pt-4 mt-4 first:mt-0 first:pt-0 first:border-none">
        <h4 className={`font-bold text-sm flex items-center gap-2 mb-2 ${titleColor}`}>
            {icon}
            <span>{title}</span>
            {tooltip && <InfoTooltip text={tooltip} />}
        </h4>
        <div className="text-sm text-slate-600 space-y-2 prose prose-sm max-w-none prose-p:my-1 prose-ul:my-1 prose-li:my-0.5">{children}</div>
    </div>
);

interface CriticalPointCardProps {
  criticalPoint: CriticalPoint;
  allEvidence: Attachment[];
  annotations: Annotation[];
  onAddAnnotation: (text: string) => void;
}

const CriticalPointCard: React.FC<CriticalPointCardProps> = memo(({ criticalPoint, allEvidence, annotations, onAddAnnotation }) => {

    const [newAnnotation, setNewAnnotation] = useState('');

    const relatedEvidence = useMemo(() => {
        if (!allEvidence || allEvidence.length === 0) return [];
        const excerptText = criticalPoint.excerpt.toLowerCase();
        const analysisText = criticalPoint.analysis.toLowerCase();
        const combinedText = excerptText + " " + analysisText;
        const keywords = new Set(combinedText.match(/\b(\w{5,})\b/g) || []); // Words with 5+ letters
        
        return allEvidence.filter(file => {
             if (!file.extractedText && (!file.tags || file.tags.length === 0)) return false;
             
             const fileText = (file.extractedText || '').toLowerCase();
             const fileTags = (file.tags || []).join(' ').toLowerCase();

             for (const keyword of keywords) {
                 if (fileText.includes(keyword) || fileTags.includes(keyword)) {
                     return true;
                 }
             }
             return false;
        });
    }, [criticalPoint, allEvidence]);

    const handleAnnotationSubmit = () => {
        if (newAnnotation.trim()) {
            onAddAnnotation(newAnnotation.trim());
            setNewAnnotation('');
        }
    };
    
    return (
        <div className={`border-l-4 border-blue-500 bg-white rounded-r-lg shadow-lg p-6`}>
            <div className="flex items-center flex-wrap gap-x-4 gap-y-2 mb-4">
                <div className={`inline-block px-3 py-1 text-sm font-bold rounded-full bg-blue-100 text-blue-800`}>
                    {criticalPoint.type}
                </div>
            </div>
            
            <Section title="Extracto del Documento (Evidencia del Error)" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 5a2 2 0 012-2h10a2 2 0 012 2v8a2 2 0 01-2 2h-2.22l.123.489a.75.75 0 01-.733 1.011H8.83a.75.75 0 01-.733-1.011L8.22 15H6a2 2 0 01-2-2V5zm2-1a1 1 0 00-1 1v8a1 1 0 001 1h8a1 1 0 001-1V5a1 1 0 00-1-1H5z" clipRule="evenodd" /></svg>} tooltip="Esta es la cita literal del documento donde la IA identificó la vulnerabilidad. Es la prueba directa del error.">
                <blockquote className="border-l-4 border-slate-300 pl-4 text-slate-500 italic">"{criticalPoint.excerpt}"</blockquote>
            </Section>

            <Section title="Análisis de la Vulnerabilidad" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9 5a1.5 1.5 0 013 0v4.5a1.5 1.5 0 01-3 0V5zm1.5 9.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" clipRule="evenodd" /></svg>} tooltip="La explicación técnica y jurídica de por qué el extracto constituye un error, una debilidad o una inconsistencia.">
                <p>{criticalPoint.analysis}</p>
            </Section>

            <Section title="Argumento Estratégico Sugerido" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path d="M10 2a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 0110 2zM10 15a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 0110 15zM10 7a3 3 0 100 6 3 3 0 000-6zM3.843 6.91a.75.75 0 011.054-.168l1.4 1.05a.75.75 0 01-.886 1.18l-1.4-1.05a.75.75 0 01-.168-1.054zM15.832 14.157a.75.75 0 01-1.054.168l-1.4-1.05a.75.75 0 01.886-1.18l1.4 1.05a.75.75 0 01.168 1.054zM5.243 14.325a.75.75 0 01-.168-1.054l1.4-1.05a.75.75 0 11.886 1.18l-1.4 1.05a.75.75 0 01-1.054-.168zM13.09 5.843a.75.75 0 01.168 1.054l-1.4 1.05a.75.75 0 01-.886-1.18l1.4-1.05a.75.75 0 011.054-.168z" /></svg>} tooltip="Un borrador del contra-argumento legal que puede utilizar para atacar este punto débil. Es la base para su escrito.">
                <div className="flex items-start gap-2">
                    <div className="relative flex-grow">
                       <p>{criticalPoint.suggestedArgument}</p>
                    </div>
                </div>
            </Section>
            
            {criticalPoint.fracturePointAnalysis && (
                <div className="mt-4 p-4 bg-amber-50 rounded-lg border-2 border-amber-400 animate-fade-in">
                    <Section title="Análisis de Punto de Fractura" titleColor="text-amber-600" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>} tooltip="El análisis ofensivo para encontrar el 'camello que pasa por el ojo de la aguja': el argumento que puede demoler el fallo.">
                        <div className="space-y-3 text-xs">
                            <p className="flex items-start"><strong className="text-amber-800 font-semibold w-40 flex-shrink-0">Tesis del Punto de Fractura:</strong> <span className="flex-1">{criticalPoint.fracturePointAnalysis.fracturePointThesis}</span></p>
                            <p className="flex items-start"><strong className="text-amber-700 font-semibold w-40 flex-shrink-0">Principio Fundamental Violado:</strong> <span className="flex-1">{criticalPoint.fracturePointAnalysis.underlyingPrinciple}</span></p>
                            <p className="flex items-start"><strong className="text-green-700 font-semibold w-40 flex-shrink-0">Implicación Estratégica (Jaque Mate):</strong> <span className="flex-1">{criticalPoint.fracturePointAnalysis.strategicImplication}</span></p>
                        </div>
                    </Section>
                </div>
            )}

            {criticalPoint.jurisprudentialShielding && criticalPoint.jurisprudentialShielding.length > 0 && (
                <div className="mt-4 p-4 bg-sky-50 rounded-lg border-2 border-sky-400 animate-fade-in">
                    <Section title="Blindaje Jurisprudencial" titleColor="text-sky-600" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>} tooltip="Anticipa los contra-argumentos de la oposición y proporciona precedentes para neutralizarlos.">
                        <div className="space-y-4">
                            {criticalPoint.jurisprudentialShielding.map((shield, index) => (
                                <div key={index} className="text-xs">
                                    <p className="flex items-start">
                                        <strong className="text-red-700 font-semibold w-36 flex-shrink-0 flex items-center gap-1">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3.293 4.293a1 1 0 011.414 0L10 8.586l5.293-4.293a1 1 0 111.414 1.414L11.414 10l5.293 5.293a1 1 0 01-1.414 1.414L10 11.414l-5.293 5.293a1 1 0 01-1.414-1.414L8.586 10 3.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                                            Ataque Anticipado:
                                        </strong>
                                        <span className="flex-1 italic">"{shield.anticipatedAttack}"</span>
                                    </p>
                                    <p className="flex items-start mt-1">
                                        <strong className="text-green-700 font-semibold w-36 flex-shrink-0 flex items-center gap-1">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                                            Precedente Defensivo:
                                        </strong>
                                        <span className="flex-1">{shield.defensivePrecedent}</span>
                                    </p>
                                </div>
                            ))}
                        </div>
                    </Section>
                </div>
            )}
            
            {relatedEvidence.length > 0 && (
                 <Section title="Evidencia Vinculada (Análisis IA)" titleColor="text-green-600" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path d="M12.25 10a.75.75 0 000-1.5H7.75a.75.75 0 000 1.5h4.5z" /><path fillRule="evenodd" d="M.879 3.121A3 3 0 013 2h14a3 3 0 013 3v10a3 3 0 01-3 3H3a3 3 0 01-3-3V6a3 3 0 012.121-2.879zM2.25 6a1.5 1.5 0 011.5-1.5h12.5a1.5 1.5 0 010 3H3.75A1.5 1.5 0 012.25 6z" clipRule="evenodd" /></svg>} tooltip="Pruebas del expediente que la IA ha vinculado a este hallazgo basándose en su contenido y etiquetas.">
                    <div className="flex flex-wrap gap-2">
                        {relatedEvidence.map(file => (
                            <div key={file.name} className="bg-green-100 text-green-800 text-xs font-semibold px-2 py-1 rounded-full flex items-center gap-1">
                                {file.evidenceType === 'IMAGE' ? '🖼️' : '📄'}
                                <span>{file.name}</span>
                            </div>
                        ))}
                    </div>
                </Section>
            )}
            
            <Section title="Anotaciones del Equipo" titleColor="text-fuchsia-600" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4.25 5.5a.75.75 0 000 1.5h11.5a.75.75 0 000-1.5H4.25zm0 4.5a.75.75 0 000 1.5h11.5a.75.75 0 000-1.5H4.25z" clipRule="evenodd" /></svg>} tooltip="Discusión interna del equipo legal sobre este hallazgo.">
                <div className="space-y-3">
                    {annotations && annotations.length > 0 ? (
                        <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                            {annotations.map(note => (
                                <div key={note.id} className="bg-fuchsia-50 p-2 rounded-md border-l-2 border-fuchsia-300">
                                    <p className="text-slate-700">{note.text}</p>
                                    <p className="text-xs text-slate-400 text-right mt-1">-- {note.author}, {new Date(note.timestamp).toLocaleDateString()}</p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-slate-400 italic text-xs">No hay anotaciones para este hallazgo.</p>
                    )}
                    <div className="flex gap-2">
                         <textarea
                            id={`annotation-input-${criticalPoint.id}`}
                            name={`annotation-input-${criticalPoint.id}`}
                            value={newAnnotation}
                            onChange={(e) => setNewAnnotation(e.target.value)}
                            placeholder="Añadir anotación para el equipo..."
                            rows={1}
                            className="flex-grow text-xs p-2 bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-fuchsia-500"
                        />
                        <button onClick={handleAnnotationSubmit} className="px-3 py-1 bg-fuchsia-600 text-white text-xs font-bold rounded-md hover:bg-fuchsia-700 disabled:bg-slate-300" disabled={!newAnnotation.trim()}>
                            Añadir
                        </button>
                    </div>
                </div>
            </Section>

        </div>
    );
});

export default CriticalPointCard;