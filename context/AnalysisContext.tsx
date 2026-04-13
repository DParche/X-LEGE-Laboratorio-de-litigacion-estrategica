import React, { createContext, useContext, useState, useCallback, useMemo, ReactNode } from 'react';
import { clearCache } from '../services/cacheService';
import {
    AppWorkflow,
    AIPersonality,
    CaseDocumentType,
    Attachment,
    AnalysisProgress,
    FullAnalysisResult,
    LegalActionProposal,
    AnalysisMetrics,
    Annotation,
    ReportSubStep,
    ArgumentAnalysis,
    AnalysisReport,
    RefinementMotion,
    AmendmentProposal,
    ComparativeAnalysisReport,
} from '../types';

import { useUIState, UIStateContext } from '../hooks/useUIState';
import { useAppNavigation } from '../hooks/useAppNavigation';
import { useFileManager } from '../hooks/useFileManager';
import { useDesignWorkflow } from '../hooks/useDesignWorkflow';
import { useCollaboration } from '../hooks/useCollaboration';
import { useAnalysisCore } from '../hooks/useAnalysisCore';

// --- TYPE DEFINITIONS for individual context hooks ---
type NavigationState = ReturnType<typeof useAppNavigation>;
type FileManagerState = ReturnType<typeof useFileManager>;
type DesignWorkflowState = ReturnType<typeof useDesignWorkflow>;
type CollaborationState = ReturnType<typeof useCollaboration>;
type AnalysisCoreState = ReturnType<typeof useAnalysisCore>;
interface SettingsState {
    aiPersonality: AIPersonality;
    setAiPersonality: (p: AIPersonality) => void;
    documentType: CaseDocumentType;
    setDocumentType: (d: CaseDocumentType) => void;
}
interface MainActionsState {
    fullReset: () => Promise<void>;
    refineAnalysis: () => void;
}

// --- CONTEXT CREATION ---
const NavigationContext = createContext<NavigationState | null>(null);
const FileManagerContext = createContext<FileManagerState | null>(null);
const DesignWorkflowContext = createContext<DesignWorkflowState | null>(null);
const CollaborationContext = createContext<CollaborationState | null>(null);
const AnalysisCoreContext = createContext<AnalysisCoreState | null>(null);
const SettingsContext = createContext<SettingsState | null>(null);
const MainActionsContext = createContext<MainActionsState | null>(null);

// --- PROVIDER COMPONENT ---
export const AnalysisProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [aiPersonality, setAiPersonality] = useState<AIPersonality>('BALANCED');
    const [documentType, setDocumentType] = useState<CaseDocumentType>('RULING');
    
    const navigation = useAppNavigation();
    const fileManager = useFileManager();
    const collaboration = useCollaboration();
    
    const designWorkflow = useDesignWorkflow({
        navigateTo: navigation.navigateTo,
        setPrimaryFile: fileManager.setPrimaryFile,
        setDocumentType: setDocumentType,
    });
    
    const analysisCore = useAnalysisCore({
        aiPersonality,
        documentType,
        primaryFile: fileManager.primaryFile,
        evidenceFiles: fileManager.evidenceFiles,
        documentB: fileManager.documentB,
        navigateTo: navigation.navigateTo,
        goToReportSubStep: navigation.goToReportSubStep,
    });

    const fullReset = useCallback(async () => {
        analysisCore.resetAnalysis();
        fileManager.resetFiles();
        designWorkflow.resetWorkflow();
        collaboration.resetAnnotations();
        navigation.resetNavigation();
        setAiPersonality('BALANCED');
        setDocumentType('RULING');
        
        try {
            await clearCache();
        } catch (e) {
            analysisCore.setError("No se pudo borrar la memoria estratégica.");
        }
    }, [analysisCore, fileManager, designWorkflow, collaboration, navigation]);
    
    const refineAnalysis = useCallback(() => {
        analysisCore.resetAnalysis();
        collaboration.resetAnnotations();
        navigation.goToReportSubStep('review');
        navigation.navigateTo('upload');
    }, [analysisCore, collaboration, navigation]);

    const settingsValue = useMemo(() => ({ aiPersonality, setAiPersonality, documentType, setDocumentType }), [aiPersonality, documentType]);
    const mainActionsValue = useMemo(() => ({ fullReset, refineAnalysis }), [fullReset, refineAnalysis]);

    return (
        <NavigationContext.Provider value={navigation}>
        <FileManagerContext.Provider value={fileManager}>
        <DesignWorkflowContext.Provider value={designWorkflow}>
        <CollaborationContext.Provider value={collaboration}>
        <AnalysisCoreContext.Provider value={analysisCore}>
        <SettingsContext.Provider value={settingsValue}>
        <MainActionsContext.Provider value={mainActionsValue}>
            {children}
        </MainActionsContext.Provider>
        </SettingsContext.Provider>
        </AnalysisCoreContext.Provider>
        </CollaborationContext.Provider>
        </DesignWorkflowContext.Provider>
        </FileManagerContext.Provider>
        </NavigationContext.Provider>
    );
};

// --- INDIVIDUAL CONSUMER HOOKS ---
export const useNavigationContext = (): NavigationState => useContext(NavigationContext)!;
export const useFileManagerContext = (): FileManagerState => useContext(FileManagerContext)!;
export const useDesignWorkflowContext = (): DesignWorkflowState => useContext(DesignWorkflowContext)!;
export const useCollaborationContext = (): CollaborationState => useContext(CollaborationContext)!;
export const useAnalysisCoreContext = (): AnalysisCoreState => useContext(AnalysisCoreContext)!;
export const useSettingsContext = (): SettingsState => useContext(SettingsContext)!;
export const useMainActionsContext = (): MainActionsState => useContext(MainActionsContext)!;


// --- FACADE HOOK for backward compatibility ---
export const useAnalysis = () => {
    const uiState = useContext(UIStateContext);
    const navigation = useContext(NavigationContext);
    const fileManager = useContext(FileManagerContext);
    const designWorkflow = useContext(DesignWorkflowContext);
    const collaboration = useContext(CollaborationContext);
    const analysisCore = useContext(AnalysisCoreContext);
    const settings = useContext(SettingsContext);
    const mainActions = useContext(MainActionsContext);

    if (!uiState || !navigation || !fileManager || !designWorkflow || !collaboration || !analysisCore || !settings || !mainActions) {
        throw new Error('useAnalysis must be used within an AnalysisProvider and UIStateProvider');
    }

    return {
        ...uiState,
        ...navigation,
        ...fileManager,
        ...designWorkflow,
        ...collaboration,
        ...analysisCore,
        ...settings,
        ...mainActions,
    };
};
