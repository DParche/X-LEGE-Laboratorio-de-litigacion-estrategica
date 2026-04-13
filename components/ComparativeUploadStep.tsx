import React, { useState, useCallback } from 'react';
import { useAnalysis } from '../context/AnalysisContext';
import { extractTextFromFile } from '../services/fileExtractor';
import type { Attachment } from '../types';
import Card from './Card';
import HelpButton from './HelpButton';

const FileDisplay: React.FC<{ file: Attachment, onRemove: () => void }> = ({ file, onRemove }) => {
    // Simplified version of FileList
    return (
        <div className="bg-slate-100 p-3 rounded-lg text-sm flex items-center w-full">
            <div className="flex-grow min-w-0">
                <p className="font-medium text-slate-800 truncate">{file.name}</p>
                <p className="text-slate-500 text-xs">{(file.size / 1024).toFixed(2)} KB - {file.status}</p>
            </div>
            <button onClick={onRemove} className="ml-3 text-slate-500 hover:text-red-600"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg></button>
        </div>
    );
}

const FileInput: React.FC<{ onFileAdded: (file: File) => void, isProcessing: boolean, accept: string }> = ({ onFileAdded, isProcessing, accept }) => {
    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0]) {
            onFileAdded(event.target.files[0]);
            event.target.value = ''; // Allow re-upload
        }
    };
    return (
        <label className={`flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg bg-slate-50 ${isProcessing ? 'cursor-wait' : 'cursor-pointer hover:bg-slate-100'}`}>
            <div className="flex flex-col items-center justify-center text-center">
                <p className="mb-1 text-sm text-slate-600 font-semibold">Haga clic para cargar</p>
                <p className="text-xs text-slate-500">.pdf, .docx, .txt</p>
            </div>
            <input type="file" className="hidden" onChange={handleFileChange} disabled={isProcessing} accept={accept} />
        </label>
    );
};

const ComparativeUploadStep: React.FC = () => {
    const {
        primaryFile: docA,
        setPrimaryFile: setDocA,
        documentB: docB,
        setDocumentB,
        startComparativeAnalysis,
        isLoading,
        error,
        goBack
    } = useAnalysis();

    const [isProcessingA, setIsProcessingA] = useState(false);
    const [isProcessingB, setIsProcessingB] = useState(false);
    
    const processFile = useCallback(async (file: File, setDoc: React.Dispatch<React.SetStateAction<Attachment | null>>, setIsProcessing: React.Dispatch<React.SetStateAction<boolean>>) => {
        setIsProcessing(true);
        const placeholder: Attachment = { name: file.name, size: file.size, type: file.type, isPrimary: false, status: 'processing', evidenceType: 'DOCUMENT' };
        setDoc(placeholder);
        try {
            const extractedText = await extractTextFromFile(file);
            setDoc({ ...placeholder, status: 'ready', extractedText });
        } catch (err) {
            setDoc({ ...placeholder, status: 'error', error: err instanceof Error ? err.message : 'Error' });
        } finally {
            setIsProcessing(false);
        }
    }, []);

    const isReadyForAnalysis = docA?.status === 'ready' && docB?.status === 'ready' && !isLoading;

    return (
        <div className="space-y-8 animate-fade-in">
             <div className="flex justify-between items-center">
                <button onClick={goBack} className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                    Volver
                </button>
                 <HelpButton />
            </div>
            <h2 className="text-2xl font-bold text-center text-slate-800">Análisis Comparativo de Documentos</h2>
            {error && <div className="p-4 text-sm text-red-800 bg-red-100 rounded-lg">{error}</div>}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <Card title="Documento A (Ej. Demanda)" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}>
                    {!docA ?
                        <FileInput onFileAdded={(file) => processFile(file, setDocA, setIsProcessingA)} isProcessing={isProcessingA} accept=".pdf,.docx,.txt" /> :
                        <FileDisplay file={docA} onRemove={() => setDocA(null)} />
                    }
                </Card>
                <Card title="Documento B (Ej. Contestación)" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>}>
                    {!docB ?
                        <FileInput onFileAdded={(file) => processFile(file, setDocumentB, setIsProcessingB)} isProcessing={isProcessingB} accept=".pdf,.docx,.txt" /> :
                        <FileDisplay file={docB} onRemove={() => setDocumentB(null)} />
                    }
                </Card>
            </div>
             <div className="text-center pt-6">
                <button onClick={startComparativeAnalysis} disabled={!isReadyForAnalysis} className="w-full md:w-auto flex items-center justify-center gap-3 px-12 py-4 bg-blue-600 text-white text-lg font-bold rounded-lg shadow-lg hover:bg-blue-700 disabled:bg-slate-400">
                    {isLoading ? 'Analizando...' : 'Iniciar Análisis Comparativo'}
                </button>
            </div>
        </div>
    );
};

export default ComparativeUploadStep;