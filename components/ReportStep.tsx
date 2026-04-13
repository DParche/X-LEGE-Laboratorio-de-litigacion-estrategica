import React, { useState, useMemo, lazy, Suspense } from 'react';
import type { FullAnalysisResult, Annotation, ReportSubStep, ArgumentAnalysis, AmendmentProposal, RefinementMotion } from '../types';
import DraftingAssistantTab from './AppealStrategyTab';
import { generateReportDocx, generateDraftDocx } from '../services/documentGenerator';
import LegalConsultantChat from './LegalConsultantChat';
import { useAnalysis } from '../context/AnalysisContext';
import InfoTooltip from './InfoTooltip';
import PageLoader from './PageLoader';
import DockedPanel from './DockedPanel';
import NavigationButtons from './report/NavigationButtons';
import Card from './Card';


const ArgumentLab = lazy(() => import('./ArgumentLab'));
const ReportReviewTab = lazy(() => import('./report/ReportReviewTab'));
const ArgumentAnalysisDisplay = lazy(() => import('./report/ArgumentAnalysisDisplay'));
const TimelineView = lazy(() => import('./report/TimelineView'));
const FinalValidationReportModal = lazy(() => import('./FinalValidationReportModal'));


const ReportStep: React.FC = () => {
    const { 
        analysisResult: fullResult, 
        fullReset, 
        refineAnalysis, 
        annotations, 
        addAnnotation, 
        reportSubStep, 
        goToReportSubStep,
        generateInitialDraft,
        isGeneratingDraft,
        initialDraft,
        runStressTestOnDraft,
        isStressTestingDraft,
        draftStressTestResult,
        runRefinement,
        isRefiningDraft,
        finalDraft,
        draftError,
        promoteToRefinementMotion,
        motionToCreate,
        isLinkingInsight,
        suggestedCpId,
        submitRefinementMotion,
        amendmentProposal,
        isProposingAmendment,
        acceptAmendment,
        rejectAmendment,
        clearMotion,
        isGeneratingSummary,
        summaryError,
        clientSummary,
        generateClientSummary,
        clearClientSummary,
        isPerformingFinalValidation,
        finalValidationResult,
        finalValidationError,
        performFinalValidation,
        clearFinalValidation,
    } = useAnalysis();
    
    const [isGeneratingDoc, setIsGeneratingDoc] = useState(false);
    const [annotationModal, setAnnotationModal] = useState<{open: boolean; text: string | null; author?: string}>({ open: false, text: null, author: undefined });
    const [selectedCpIdForAnnotation, setSelectedCpIdForAnnotation] = useState<string | null>(null);
    const [isPanelOpen, setIsPanelOpen] = useState(false);
    const [isCopied, setIsCopied] = useState(false);
    const [isExporting, setIsExporting] = useState(false);
    const [refinementInstruction, setRefinementInstruction] = useState('');
    const [selectedCpIdForMotion, setSelectedCpIdForMotion] = useState<string | null>(null);
    const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false);
    const [isSummaryCopied, setIsSummaryCopied] = useState(false);
    const [isTimelineModalOpen, setIsTimelineModalOpen] = useState(false);
    
    const timelineEvents = useMemo(() => fullResult?.report.timeline, [fullResult]);

    React.useEffect(() => {
        if (clientSummary || summaryError) {
            setIsSummaryModalOpen(true);
        }
    }, [clientSummary, summaryError]);

    const handleCloseSummaryModal = () => {
        setIsSummaryModalOpen(false);
        clearClientSummary();
    };
    
    const handleCopySummary = () => {
        if (!clientSummary) return;
        navigator.clipboard.writeText(clientSummary);
        setIsSummaryCopied(true);
        setTimeout(() => setIsSummaryCopied(false), 2500);
    };


    const handlePromoteToAnnotation = (text: string, author?: string) => {
        setAnnotationModal({ open: true, text, author });
        if (fullResult && fullResult.report.criticalPoints.length > 0) {
            setSelectedCpIdForAnnotation(fullResult.report.criticalPoints[0].id);
        }
    };

    const handleConfirmAnnotation = () => {
        if (selectedCpIdForAnnotation && annotationModal.text) {
            addAnnotation(selectedCpIdForAnnotation, annotationModal.text, annotationModal.author);
        }
        setAnnotationModal({ open: false, text: null, author: undefined });
        setSelectedCpIdForAnnotation(null);
    };

    const handleCopyFinalDraft = () => {
        if (!finalDraft) return;
        navigator.clipboard.writeText(finalDraft);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2500);
    };

    const handleExportFinalDraft = async () => {
        if (!finalDraft) return;
        setIsExporting(true);
        try {
            await generateDraftDocx(finalDraft, 'Borrador_Estrategico_Refinado.docx');
        } catch (error) {
            console.error("Failed to export final draft:", error);
        } finally {
            setIsExporting(false);
        }
    };
    
    const handleCancelMotion = () => {
        clearMotion();
        setRefinementInstruction('');
        setSelectedCpIdForMotion(null);
    };

    const handleSubmitMotion = () => {
        if (!refinementInstruction || !motionToCreate || !selectedCpIdForMotion) return;
        const motion: RefinementMotion = {
            insightText: motionToCreate.insightText,
            linkedCriticalPointId: selectedCpIdForMotion,
            refinementInstruction,
        };
        
        // Close the modal and clean up state first.
        handleCancelMotion();

        // Then, initiate the background process.
        submitRefinementMotion(motion);
    };

    React.useEffect(() => {
        if (suggestedCpId) {
            setSelectedCpIdForMotion(suggestedCpId);
        }
    }, [suggestedCpId]);


    if (!fullResult) {
        return <PageLoader />;
    }
    
    const report = fullResult.report;

    const isEffectivelyEmpty = !report.caseOverview || report.criticalPoints?.length === 0;

    const handleGenerateDocument = async () => {
        setIsGeneratingDoc(true);
        try {
            await generateReportDocx(report, fullResult.documentType);
        } catch (error) {
            console.error("Failed to generate document:", error);
        } finally {
            setIsGeneratingDoc(false);
        }
    };
    
    if (isEffectivelyEmpty) {
        return (
             <div className="space-y-12 animate-fade-in-slow">
                <div className="text-center py-10 px-6 bg-red-100 border-2 border-red-500 rounded-lg shadow-2xl shadow-red-500/20">
                     <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-16 w-16 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                    <h2 className="mt-4 text-2xl font-extrabold text-red-900">Fallo Catastrófico del Análisis</h2>
                    <p className="mt-2 text-md text-red-800">La IA devolvió un informe sin contenido sustancial. Esto es inaceptable.</p>
                    <p className="mt-2 text-sm text-slate-700">Esto puede deberse a un problema con los documentos de entrada o a un fallo interno del modelo. Por favor, intente el análisis de nuevo.</p>
                     <div className="mt-8">
                        <button
                          onClick={fullReset}
                          className="px-8 py-3 bg-red-600 text-white font-bold rounded-lg shadow-lg hover:bg-red-700 focus:outline-none focus:ring-4 focus:ring-red-500 focus:ring-opacity-50 transition-colors"
                        >
                          Reiniciar Análisis
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const isValidationModalOpen = !!finalValidationResult || isPerformingFinalValidation || !!finalValidationError;

    const renderSubStepContent = () => {
        switch (reportSubStep) {
            case 'review':
                return (
                    <>
                        <Suspense fallback={<PageLoader />}>
                            <ReportReviewTab 
                                fullResult={fullResult} 
                                annotations={annotations} 
                                addAnnotation={addAnnotation}
                                onOpenTimeline={() => setIsTimelineModalOpen(true)}
                            />
                        </Suspense>
                        <NavigationButtons
                            onContinue={() => goToReportSubStep('draft')}
                            continueText="Continuar a Borrador Inicial"
                        />
                    </>
                );
            case 'lab':
                return (
                    <>
                        <Suspense fallback={<PageLoader />}>
                            <ArgumentLab fullResult={fullResult} />
                        </Suspense>
                        <NavigationButtons
                            onBack={() => goToReportSubStep('review')}
                            backText="Volver a la Revisión"
                        />
                    </>
                );
            case 'draft':
                return (
                    <>
                        <DraftingAssistantTab
                            report={report} 
                            aiPersonality={fullResult.aiPersonality}
                            documentType={fullResult.documentType}
                            onGenerateDraft={generateInitialDraft}
                            isLoading={isGeneratingDraft}
                            draftText={initialDraft}
                            error={draftError}
                        />
                        <NavigationButtons
                            onBack={() => goToReportSubStep('review')}
                            backText="Volver a Revisión"
                            onContinue={() => goToReportSubStep('stress_test')}
                            continueText="Someter a Stress Test"
                            showContinue={!!initialDraft}
                        />
                    </>
                );
            case 'stress_test':
                 return (
                    <Card
                        title="Stress Test del Borrador"
                        icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A11.953 11.953 0 0112 13.5c-2.998 0-5.74 1.1-7.843 2.918m15.686 0A8.959 8.959 0 0121 12c0-3.182-1.225-6.075-3.21-8.22" /></svg>}
                    >
                         <p className="text-sm text-slate-500 mb-4">
                            Un 'Magistrado de IA' analizará el borrador completo para encontrar sus debilidades, anticipar contra-argumentos y evaluar su solidez general.
                        </p>
                        <textarea id="stress-test-initial-draft" name="stress-test-initial-draft" readOnly value={initialDraft || ''} rows={10} className="w-full p-2 bg-slate-100 border rounded-md font-mono text-xs mb-4" />
                        
                        {!draftStressTestResult && !draftError && (
                             <div className="text-center">
                                <button onClick={runStressTestOnDraft} disabled={isStressTestingDraft} className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 bg-blue-600 text-white font-bold rounded-lg shadow-md hover:bg-blue-700 disabled:bg-slate-400">
                                    {isStressTestingDraft ? 'Analizando...' : 'Iniciar Stress Test'}
                                </button>
                            </div>
                        )}
                        {draftError && (
                            <div className="mt-4 p-3 text-sm text-red-800 bg-red-100 rounded-lg border border-red-500 text-center">
                                <span className="font-bold">Error: </span>{draftError}
                                <button onClick={runStressTestOnDraft} className="ml-4 font-bold underline hover:text-red-600">
                                    Reintentar Stress Test
                                </button>
                            </div>
                        )}
                        
                        <Suspense fallback={<PageLoader />}>
                            {draftStressTestResult && <ArgumentAnalysisDisplay analysis={draftStressTestResult} />}
                        </Suspense>

                        <NavigationButtons
                            onBack={() => goToReportSubStep('draft')}
                            backText="Volver al Borrador"
                            onContinue={() => goToReportSubStep('refine')}
                            continueText="Continuar a Refinamiento Final"
                            showContinue={!!draftStressTestResult}
                        />

                    </Card>
                );
            case 'refine':
                return (
                    <Card
                        title="Refinamiento y Síntesis Final"
                        icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg>}
                    >
                        <p className="text-sm text-slate-500 mb-4">
                            Un "Editor Legal Senior de IA" sintetizará el borrador inicial y la crítica del Stress Test para producir un documento final altamente cualificado.
                        </p>

                        {!finalDraft && !draftError && (
                             <div className="text-center mb-6">
                                <button onClick={runRefinement} disabled={isRefiningDraft} className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 bg-blue-600 text-white font-bold rounded-lg shadow-md hover:bg-blue-700 disabled:bg-slate-400">
                                    {isRefiningDraft ? 'Sintetizando...' : 'Generar Documento Final'}
                                </button>
                            </div>
                        )}
                         {draftError && (
                            <div className="my-4 p-3 text-sm text-red-800 bg-red-100 rounded-lg border border-red-500 text-center">
                                <span className="font-bold">Error: </span>{draftError}
                                <button onClick={runRefinement} className="ml-4 font-bold underline hover:text-red-600">
                                    Reintentar Refinamiento
                                </button>
                            </div>
                        )}
                        
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            <div>
                                <h4 className="font-bold text-sm mb-1">Borrador Inicial</h4>
                                <textarea id="refine-initial-draft" name="refine-initial-draft" readOnly value={initialDraft || ''} rows={15} className="w-full p-2 bg-slate-100 border rounded-md font-mono text-xs" />
                            </div>
                             <div>
                                <h4 className="font-bold text-sm mb-1">Documento Final Refinado</h4>
                                <textarea id="refine-final-draft" name="refine-final-draft" readOnly value={finalDraft || (isRefiningDraft ? 'Generando...' : '')} rows={15} className="w-full p-2 bg-green-50 border rounded-md font-mono text-xs focus:outline-none ring-2 ring-green-500" />
                            </div>
                        </div>

                        {finalDraft && (
                            <div className="mt-4 flex justify-end gap-2">
                                <button
                                    onClick={handleCopyFinalDraft}
                                    className="px-4 py-2 text-sm font-semibold rounded-md bg-slate-200 text-slate-700 hover:bg-slate-300 transition-colors"
                                >
                                    {isCopied ? '¡Copiado!' : 'Copiar Texto'}
                                </button>
                                <button
                                    onClick={handleExportFinalDraft}
                                    disabled={isExporting}
                                    className="px-4 py-2 text-sm font-semibold rounded-md bg-blue-100 text-blue-700 hover:bg-blue-200 disabled:bg-slate-200 disabled:text-slate-500 transition-colors inline-flex items-center gap-2"
                                >
                                    {isExporting ? (
                                        <>
                                            <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                            <span>Exportando...</span>
                                        </>
                                    ) : (
                                        <>
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                                            <span>Exportar (.docx)</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        )}

                        <NavigationButtons
                            onBack={() => goToReportSubStep('stress_test')}
                            backText="Volver a Stress Test"
                        />
                    </Card>
                );

            default:
                return null;
        }
    };

  return (
    <div className="relative">
        <div className={`transition-[padding-right] duration-500 ease-in-out ${isPanelOpen ? 'pr-0 lg:pr-[calc(40%+2rem)]' : 'pr-0'}`}>
            <div className="space-y-8 animate-fade-in-slow">
                
                {amendmentProposal && (
                     <div className="p-4 bg-blue-50 border-2 border-blue-500 rounded-lg shadow-lg animate-fade-in-up">
                        <h3 className="text-lg font-bold text-blue-800">Propuesta de Enmienda de IA</h3>
                        <p className="text-sm text-blue-700 mb-2">{amendmentProposal.justification}</p>
                        <div className="grid grid-cols-2 gap-4 my-4">
                            <div>
                                <h4 className="font-semibold text-xs text-red-700 mb-1">Texto Original</h4>
                                <p className="text-xs p-2 bg-red-100 rounded-md border border-red-200">{amendmentProposal.originalText}</p>
                            </div>
                             <div>
                                <h4 className="font-semibold text-xs text-green-700 mb-1">Texto Propuesto</h4>
                                <p className="text-xs p-2 bg-green-100 rounded-md border border-green-200">{amendmentProposal.proposedText}</p>
                            </div>
                        </div>
                        <div className="flex justify-end gap-3">
                            <button onClick={rejectAmendment} className="px-4 py-2 text-sm font-semibold rounded-md bg-slate-200 text-slate-700 hover:bg-slate-300">Rechazar</button>
                            <button onClick={acceptAmendment} className="px-4 py-2 text-sm font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700">Aceptar Enmienda</button>
                        </div>
                    </div>
                )}
                {isProposingAmendment && <PageLoader />}
                
                {renderSubStepContent()}
                
                <div className="mt-12 pt-8 border-t border-slate-300 flex justify-center flex-wrap gap-4">
                     <button
                      onClick={handleGenerateDocument}
                      disabled={isGeneratingDoc}
                      className="flex items-center gap-3 px-6 py-3 bg-blue-600 text-white font-bold rounded-lg shadow-lg hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500 focus:ring-opacity-50 disabled:bg-slate-400 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
                    >
                      {isGeneratingDoc ? (
                          <>
                              <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                              <span>Generando...</span>
                          </>
                      ) : (
                          <>
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                              <span>Exportar Informe (.docx)</span>
                          </>
                      )}
                        <InfoTooltip text="Descarga un informe completo en formato .docx, listo para editar y archivar. Incluye todo el análisis: resumen, narrativa, teorías y todos los puntos críticos detallados." />
                    </button>
                    <button
                        onClick={generateClientSummary}
                        disabled={isGeneratingSummary}
                        className="flex items-center gap-3 px-6 py-3 bg-teal-600 text-white font-bold rounded-lg shadow-lg hover:bg-teal-700 focus:outline-none focus:ring-4 focus:ring-teal-500 focus:ring-opacity-50 disabled:bg-slate-400 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
                    >
                      {isGeneratingSummary ? (
                          <>
                              <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                              <span>Generando...</span>
                          </>
                      ) : (
                          <>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                            <span>Generar Resumen para Cliente</span>
                          </>
                      )}
                    </button>
                    <button
                        onClick={performFinalValidation}
                        disabled={isPerformingFinalValidation || !finalDraft}
                        className="flex items-center gap-3 px-6 py-3 bg-green-600 text-white font-bold rounded-lg shadow-lg hover:bg-green-700 focus:outline-none focus:ring-4 focus:ring-green-500 focus:ring-opacity-50 disabled:bg-slate-400 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
                    >
                      {isPerformingFinalValidation ? (
                          <>
                              <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                              <span>Validando...</span>
                          </>
                      ) : (
                          <>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            <span>Control de Calidad Final</span>
                          </>
                      )}
                      <InfoTooltip text="Compara el borrador final contra el documento original para verificar que todos los argumentos y hechos clave han sido cubiertos. Es el último paso de validación antes de finalizar." />
                    </button>
                </div>
            </div>
        </div>

        <div className={`fixed top-28 right-8 z-50 w-full lg:w-2/5 max-w-lg transition-transform duration-500 ease-in-out ${isPanelOpen ? 'translate-x-0' : 'translate-x-[calc(100%+2rem)]'}`}>
          <DockedPanel
              isOpen={isPanelOpen}
              onClose={() => setIsPanelOpen(false)}
              title="Consultor Legal IA"
          >
              <Suspense fallback={<PageLoader />}>
                <LegalConsultantChat
                    onPromoteToAnnotation={handlePromoteToAnnotation}
                    onPromoteToRefinement={(insightText, author) => {
                        promoteToRefinementMotion(insightText, author);
                    }}
                />
              </Suspense>
          </DockedPanel>
        </div>

         {!isPanelOpen && (
          <button
              onClick={() => setIsPanelOpen(true)}
              className="fixed bottom-8 right-8 z-50 flex items-center gap-3 px-6 py-3 bg-blue-600 text-white font-bold rounded-full shadow-2xl hover:bg-blue-700 transition-all transform hover:scale-110"
          >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
              Consultor IA
          </button>
      )}

      {isSummaryModalOpen && (
          <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4">
              <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-2xl">
                  <h3 className="text-lg font-bold text-slate-800">Resumen para Cliente</h3>
                  {summaryError ? (
                      <p className="text-red-600 mt-4">{summaryError}</p>
                  ) : (
                      <>
                          <textarea readOnly value={clientSummary || ''} rows={12} className="w-full mt-4 p-2 bg-slate-50 border rounded-md font-sans text-sm"></textarea>
                          <div className="mt-2 text-right">
                              <button onClick={handleCopySummary} className="px-4 py-2 bg-slate-200 text-sm font-semibold rounded-md hover:bg-slate-300">{isSummaryCopied ? '¡Copiado!' : 'Copiar Resumen'}</button>
                          </div>
                      </>
                  )}
                  <div className="mt-6 flex justify-end">
                      <button onClick={handleCloseSummaryModal} className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-md">Cerrar</button>
                  </div>
              </div>
          </div>
      )}

      {annotationModal.open && (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4">
          <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-lg">
            <h3 className="text-lg font-bold">Añadir Anotación Colaborativa</h3>
            <p className="text-sm text-slate-500 mt-2 italic">"{annotationModal.text}"</p>
            <div className="mt-4">
              <label htmlFor="cp-select" className="text-sm font-semibold text-slate-700 block mb-1">Vincular al Hallazgo:</label>
              <select
                id="cp-select"
                value={selectedCpIdForAnnotation || ''}
                onChange={(e) => setSelectedCpIdForAnnotation(e.target.value)}
                className="w-full p-2 border border-slate-300 rounded-md bg-white focus:ring-blue-500 focus:border-blue-500"
              >
                {fullResult?.report.criticalPoints.map(cp => (
                  <option key={cp.id} value={cp.id}>{cp.type}</option>
                ))}
              </select>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button onClick={() => setAnnotationModal({ open: false, text: null })} className="px-4 py-2 bg-slate-200 text-slate-700 font-semibold rounded-md hover:bg-slate-300">Cancelar</button>
              <button onClick={handleConfirmAnnotation} className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700">Confirmar</button>
            </div>
          </div>
        </div>
      )}
      
      {motionToCreate && (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-2xl relative">
                <button onClick={handleCancelMotion} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600" aria-label="Cerrar moción de refinamiento">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
                <h3 className="text-xl font-bold text-slate-800">Moción de Refinamiento</h3>
                <div className="mt-4 border-t border-slate-200 pt-4">
                    <p className="text-sm font-semibold text-slate-700">Insight Promovido:</p>
                    <blockquote className="mt-1 text-sm text-slate-600 border-l-4 border-blue-300 pl-4 py-2 bg-blue-50">
                        "{motionToCreate.insightText}"
                    </blockquote>
                </div>

                {isLinkingInsight ? (
                    <div className="mt-6 flex items-center justify-center space-x-2 text-slate-600">
                        <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        <span>Vinculando insight a un hallazgo...</span>
                    </div>
                ) : (
                    <>
                        <div className="mt-4">
                            <label htmlFor="cp-motion-select" className="text-sm font-semibold text-slate-700 block mb-1">
                                Vincular al Hallazgo (Sugerencia de IA):
                            </label>
                            <select
                                id="cp-motion-select"
                                value={selectedCpIdForMotion || ''}
                                onChange={(e) => setSelectedCpIdForMotion(e.target.value)}
                                className="w-full p-2 border border-slate-300 rounded-md bg-white focus:ring-blue-500 focus:border-blue-500"
                            >
                                {fullResult?.report.criticalPoints.map(cp => (
                                    <option key={cp.id} value={cp.id}>{cp.type}</option>
                                ))}
                            </select>
                        </div>
                        <div className="mt-4">
                            <label htmlFor="refinement-instruction" className="text-sm font-semibold text-slate-700 block mb-1">
                                Instrucción de Refinamiento:
                            </label>
                            <textarea
                                id="refinement-instruction"
                                value={refinementInstruction}
                                onChange={(e) => setRefinementInstruction(e.target.value)}
                                rows={4}
                                placeholder="Ej: 'Integra este insight en la sección de hechos para fortalecer la narrativa de la negligencia.'"
                                className="w-full p-2 border border-slate-300 rounded-md bg-white focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>
                    </>
                )}

                <div className="mt-6 flex justify-end gap-2">
                    <button onClick={handleCancelMotion} className="px-4 py-2 bg-slate-200 text-slate-700 font-semibold rounded-md hover:bg-slate-300">
                        Cancelar
                    </button>
                    <button 
                        onClick={handleSubmitMotion}
                        disabled={isLinkingInsight || !refinementInstruction.trim() || !selectedCpIdForMotion}
                        className="px-4 py-2 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 disabled:bg-slate-400"
                    >
                        Confirmar y Generar Enmienda
                    </button>
                </div>
            </div>
        </div>
      )}


        {isTimelineModalOpen && (
            <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4" aria-modal="true">
                <div className="bg-slate-50 p-6 rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col">
                    <div className="flex justify-between items-center mb-4 flex-shrink-0 border-b border-slate-300 pb-4">
                        <h3 className="text-xl font-bold text-slate-800">Línea de Tiempo del Caso</h3>
                        <div className="flex items-center gap-4">
                            <button onClick={() => setIsTimelineModalOpen(false)} className="p-2 rounded-full text-slate-500 hover:bg-slate-200 transition-colors">
                                 <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>
                    </div>
                    <div className="flex-grow overflow-y-auto pr-4 -mr-4">
                        {!timelineEvents || timelineEvents.length === 0 ? (
                            <div className="text-center p-8 text-slate-500">
                                <p>La línea de tiempo no fue generada en el análisis inicial.</p>
                                <p className="text-xs">Esto puede ocurrir si los documentos no contenían fechas claras.</p>
                            </div>
                        ) : (
                            <Suspense fallback={<PageLoader />}>
                                <TimelineView events={timelineEvents} />
                            </Suspense>
                        )}
                    </div>
                </div>
            </div>
        )}
        
        {isValidationModalOpen && (
            <Suspense fallback={<div className="fixed inset-0 bg-black/50 z-[100]"><PageLoader/></div>}>
                <FinalValidationReportModal
                    report={finalValidationResult}
                    isLoading={isPerformingFinalValidation}
                    error={finalValidationError}
                    onClose={clearFinalValidation}
                />
            </Suspense>
        )}

    </div>
  );
};
export default ReportStep;