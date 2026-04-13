import React, { useMemo, useCallback, memo } from 'react';
import type { Attachment } from '../types';
import { useAnalysis } from '../context/AnalysisContext';
import { useFileProcessor } from '../hooks/useFileProcessor';
import { useWebSearch } from '../hooks/useWebSearch';
import Card from './Card';
import InfoTooltip from './InfoTooltip';

const FileInput: React.FC<{ title: string, description: string, onFilesAdded: (files: File[]) => void, isProcessing: boolean, isPrimary?: boolean, accept: string }> = memo(({ title, description, onFilesAdded, isProcessing, isPrimary = false, accept }) => {
  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files) return;
    onFilesAdded(Array.from(event.target.files));
    event.target.value = ''; // Allow re-upload
  };

  return (
    <div className="w-full">
        <label htmlFor={isPrimary ? 'primary-upload' : 'evidence-upload'} className={`flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg bg-slate-50 ${isProcessing ? 'cursor-wait border-slate-300' : 'cursor-pointer hover:bg-slate-100 border-slate-300'}`}>
            <div className="flex flex-col items-center justify-center text-center">
                 <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 mb-3 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-4-4V7a4 4 0 014-4h5l4 4v7a4 4 0 01-4 4H7z" /></svg>
                <p className="mb-1 text-sm text-slate-600"><span className="font-semibold text-slate-800">{title}</span></p>
                <p className="text-xs text-slate-500">{description}</p>
            </div>
            <input id={isPrimary ? 'primary-upload' : 'evidence-upload'} name={isPrimary ? 'primary-upload' : 'evidence-upload'} type="file" className="hidden" multiple={!isPrimary} onChange={handleFileChange} disabled={isProcessing} accept={accept} />
        </label>
    </div>
  );
});

const FileList: React.FC<{ files: Attachment[], onRemove: (name: string) => void, onTranslate: (file: Attachment) => void, translatingFile: string | null, onTagsChange: (fileName: string, tags: string[]) => void }> = memo(({ files, onRemove, onTranslate, translatingFile, onTagsChange }) => {
    const getFileIcon = (file: Attachment) => {
        if (file.evidenceType === 'IMAGE') return <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-pink-500 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" /></svg>;
        if (file.evidenceType === 'WEB_SEARCH') return <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-cyan-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>;
        if (file.type?.startsWith('application/pdf')) return <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-500 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 2a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2V8.343a1 1 0 00-.293-.707l-5.343-5.343A1 1 0 009.657 2H4zm5 6a1 1 0 10-2 0v2.586l-1.293-1.293a1 1 0 00-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L10 10.586V8H9z" clipRule="evenodd" /></svg>;
        if (file.type?.includes('word')) return <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-500 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 2a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2V8.343a1 1 0 00-.293-.707l-5.343-5.343A1 1 0 009.657 2H4zm3 8a1 1 0 000 2h6a1 1 0 100-2H7z" clipRule="evenodd" /></svg>;
        return <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-400 flex-shrink-0" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" /></svg>;
    };

    const StatusIndicator: React.FC<{ status: Attachment['status']; isTranslated: boolean; error?: string; }> = ({ status, isTranslated, error }) => {
        if (status === 'processing') return <span className="text-xs text-blue-600 flex items-center gap-1"><svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Procesando</span>;
        if (status === 'error') return (
            <span className="text-xs text-red-600 flex items-center gap-1 cursor-help" title={error}>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
                Error
            </span>
        );
        if (status === 'ready' && isTranslated) return <span className="text-xs text-green-600 flex items-center gap-1"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path d="M5.5 16.5a1 1 0 01-1.414-1.414L8.586 10.586 4.086 6.086A1 1 0 015.5 4.672l5.5 5.5a1 1 0 010 1.414l-5.5 5.5zM12.5 16.5a1 1 0 01-1.414-1.414L15.586 10.586 11.086 6.086A1 1 0 0112.5 4.672l5.5 5.5a1 1 0 010 1.414l-5.5 5.5z" /></svg> Traducido</span>;
        if (status === 'ready') return <span className="text-xs text-green-600">Listo</span>;
        return null;
    };

    return (
        <ul className="space-y-3 mt-4">
            {files.map((file) => (
                <li key={file.name} className="flex flex-col bg-slate-100 p-3 rounded-lg text-sm transition-all duration-300">
                    <div className="flex items-center w-full">
                        <div className="flex-shrink-0 mr-3">{getFileIcon(file)}</div>
                        <div className="flex-grow min-w-0">
                            <p className="font-medium text-slate-800 truncate" title={file.name}>
                                {file.name}
                            </p>
                            <p className="text-slate-500 text-xs">{(file.size / 1024).toFixed(2)} KB</p>
                        </div>
                        <div className="flex-shrink-0 flex items-center gap-3 ml-3">
                            <StatusIndicator status={file.status} isTranslated={!!file.translatedText} error={file.error} />
                            {file.evidenceType === 'DOCUMENT' && file.status === 'ready' && !file.translatedText && (
                                <button
                                    onClick={() => onTranslate(file)}
                                    disabled={translatingFile === file.name}
                                    className="p-1.5 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 disabled:bg-slate-200 disabled:text-slate-400 transition-colors"
                                    aria-label={`Traducir el archivo ${file.name} a Español`}
                                >
                                    {translatingFile === file.name 
                                        ? <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                        : <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path d="M5.5 16.5a1 1 0 01-1.414-1.414L8.586 10.586 4.086 6.086A1 1 0 015.5 4.672l5.5 5.5a1 1 0 010 1.414l-5.5 5.5zM12.5 16.5a1 1 0 01-1.414-1.414L15.586 10.586 11.086 6.086A1 1 0 0112.5 4.672l5.5 5.5a1 1 0 010 1.414l-5.5 5.5z" /></svg>
                                    }
                                </button>
                            )}
                            <button
                                onClick={() => onRemove(file.name)}
                                className="text-slate-500 hover:text-red-600 transition-colors"
                                aria-label={`Eliminar el archivo ${file.name}`}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
                            </button>
                        </div>
                    </div>
                    {!file.isPrimary && file.status === 'ready' && (
                        <div className="mt-2 pt-2 border-t border-slate-200">
                             <input
                                type="text"
                                id={`tags-${file.name}`}
                                name={`tags-${file.name}`}
                                placeholder="Añadir etiquetas (ej. contrato, peritaje)"
                                defaultValue={file.tags?.join(', ') || ''}
                                onBlur={(e) => onTagsChange(file.name, e.target.value.split(',').map(t => t.trim()).filter(Boolean))}
                                className="w-full text-xs px-2 py-1 bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                            />
                        </div>
                    )}
                </li>
            ))}
        </ul>
    );
});


const UploadStep: React.FC = () => {
  const { 
      error: analysisError, 
      startAnalysis, 
      isLoading,
      primaryFile,
      setPrimaryFile,
      evidenceFiles,
      setEvidenceFiles
  } = useAnalysis();

  const {
      processAndAddFiles,
      handleTranslateFile,
      translatingFile,
      processingError,
      isProcessingAnyFile
  } = useFileProcessor(setPrimaryFile, setEvidenceFiles);

  const webSearch = useWebSearch(useCallback((newFile) => {
      setEvidenceFiles(prev => [...prev, newFile]);
  }, [setEvidenceFiles]));

  const anyFileProcessing = useMemo(() => {
    return isProcessingAnyFile(primaryFile, evidenceFiles) || webSearch.isSearching;
  }, [primaryFile, evidenceFiles, isProcessingAnyFile, webSearch.isSearching]);


  const handleRunAnalysis = () => {
    if (!primaryFile || !primaryFile.extractedText || primaryFile.status !== 'ready') {
      // Este error es local a la acción de click, no es un estado permanente.
      alert("Debe subir y procesar el documento principal para poder iniciar el análisis.");
      return;
    }
    startAnalysis();
  };
    
  const handleRemoveFile = useCallback((name: string) => {
      if (primaryFile && primaryFile.name === name) {
          setPrimaryFile(null);
      } else {
          setEvidenceFiles(prev => prev.filter(f => f.name !== name));
      }
  }, [primaryFile, setPrimaryFile, setEvidenceFiles]);
  
  const handleTagsChange = useCallback((fileName: string, tags: string[]) => {
      setEvidenceFiles(prev => prev.map(f => f.name === fileName ? { ...f, tags } : f));
  }, [setEvidenceFiles]);

  const analysisButtonText = "Iniciar Autopsia Judicial";

  return (
      <div className="space-y-8 animate-fade-in-slow">
          {(analysisError || processingError) && (
              <div className="p-4 mb-4 text-sm text-red-800 bg-red-100 rounded-lg border border-red-500" role="alert">
                  <span className="font-bold">Error:</span> {analysisError || processingError}
              </div>
          )}

          <Card
              title={"Paso 1: Fallo, Sentencia o Providencia a Deconstruir"}
              icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
          >
              <p className="text-sm text-slate-500 mb-4">
                  Cargue la decisión judicial que será el foco del análisis. Este es el único archivo obligatorio.
              </p>
              {!primaryFile ? (
                   <FileInput 
                      title="Haga clic para cargar el documento"
                      description=".pdf, .docx, .txt. Sin límite de tamaño."
                      onFilesAdded={(files) => processAndAddFiles(files, true)}
                      isProcessing={anyFileProcessing}
                      isPrimary={true}
                      accept=".pdf,.docx,.txt"
                   />
              ) : (
                  <FileList files={[primaryFile]} onRemove={handleRemoveFile} onTranslate={handleTranslateFile} translatingFile={translatingFile} onTagsChange={()=>{}} />
              )}
          </Card>
          
          <Card
              title={
                  <span className="flex items-center">
                      Paso 2: Gestión de Evidencia (Opcional)
                      <InfoTooltip text="Añadir documentos de prueba, transcripciones o informes mejora radicalmente la calidad del análisis. Asigne etiquetas a cada prueba para que la IA pueda vincularlas inteligentemente a los hallazgos en el informe final." />
                  </span>
              }
              icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>}
          >
              <div className="space-y-6">
                   <FileInput 
                      title="Cargar Documentos de Prueba"
                      description=".pdf, .docx, .xlsx, .txt, etc."
                      onFilesAdded={(files) => processAndAddFiles(files, false)}
                      isProcessing={anyFileProcessing}
                      accept=".pdf,.docx,.xlsx,.xls,.txt"
                   />
                  <FileInput
                      title="Cargar Evidencia Visual"
                      description=".png, .jpg, .jpeg, .webp"
                      onFilesAdded={(files) => processAndAddFiles(files, false)}
                      isProcessing={anyFileProcessing}
                      accept="image/png,image/jpeg,image/webp"
                  />
                  
                   {/* Web Search input */}
                   <div className="space-y-2">
                       <label htmlFor="web-search" className="text-sm font-medium text-slate-700 flex items-center">
                          Realizar Investigación Web
                          <InfoTooltip text="La IA realizará una búsqueda en Google sobre el tema que especifique (ej. 'jurisprudencia sobre vicios de procedimiento en Colombia'). Sintetizará los resultados en un informe y lo añadirá como prueba." />
                       </label>
                       <div className="flex gap-2">
                           <input
                               id="web-search"
                               name="web-search"
                               type="text"
                               value={webSearch.query}
                               onChange={(e) => webSearch.setQuery(e.target.value)}
                               onKeyDown={(e) => e.key === 'Enter' && !webSearch.isSearching && webSearch.handleSearch()}
                               placeholder="Buscar jurisprudencia sobre vicios de procedimiento..."
                               className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800"
                               disabled={webSearch.isSearching}
                           />
                           <button
                               onClick={webSearch.handleSearch}
                               disabled={webSearch.isSearching || !webSearch.query}
                               className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 disabled:bg-slate-400 transition-colors"
                           >
                              {webSearch.isSearching ? 'Buscando...' : 'Buscar'}
                           </button>
                       </div>
                       {webSearch.error && <p className="text-xs text-red-600 mt-1">{webSearch.error}</p>}
                   </div>
                   
                  {evidenceFiles.length > 0 && <FileList files={evidenceFiles} onRemove={handleRemoveFile} onTranslate={handleTranslateFile} translatingFile={translatingFile} onTagsChange={handleTagsChange} />}
              </div>
          </Card>

          <div className="text-center pt-6">
              <button
                  onClick={handleRunAnalysis}
                  disabled={isLoading || !primaryFile || primaryFile.status !== 'ready' || anyFileProcessing}
                  className="w-full md:w-auto flex items-center justify-center gap-3 px-12 py-4 bg-blue-600 text-white text-lg font-bold rounded-lg shadow-lg hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500 focus:ring-opacity-50 disabled:bg-slate-400 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
              >
                  {isLoading ? (
                      <>
                          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                          <span>Procesando...</span>
                      </>
                  ) : (
                      <>
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                          <span>{analysisButtonText}</span>
                      </>
                  )}
              </button>
              {(!primaryFile || primaryFile.status !== 'ready') && <p className="text-xs text-slate-500 mt-2">Debe cargar y procesar un documento para continuar.</p>}
              {anyFileProcessing && !isLoading && <p className="text-xs text-blue-600 mt-2">Espere a que todos los archivos terminen de procesarse...</p>}
          </div>
      </div>
  );
};

export default UploadStep;