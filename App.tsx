

import React, { lazy, Suspense } from 'react';
import { useAnalysis } from './context/AnalysisContext';
import Header from './components/Header';
import Footer from './components/Footer';
import PageLoader from './components/PageLoader';
import StepIndicator from './components/StepIndicator';
import ZoomControls from './components/ZoomControls';
import PerformanceMetrics from './components/PerformanceMetrics';

// Lazy load components for code-splitting
const EntryStep = lazy(() => import('./components/EntryStep'));
const NarrativeInputStep = lazy(() => import('./components/NarrativeInputStep'));
const StrategyProposalStep = lazy(() => import('./components/StrategyProposalStep'));
const UploadStep = lazy(() => import('./components/UploadStep'));
const AnalyzingStep = lazy(() => import('./components/AnalyzingStep'));
const ReportStep = lazy(() => import('./components/ReportStep'));
const UserManual = lazy(() => import('./components/UserManual'));
const ComparativeUploadStep = lazy(() => import('./components/ComparativeUploadStep'));
const ComparativeReportStep = lazy(() => import('./components/ComparativeReportStep'));


function App() {
  const {
    currentScreen,
    isManualOpen,
    toggleManual,
    selectWorkflow,
    submitNarrative,
    goBack,
    proposedStrategies,
    selectStrategy,
    zoomLevel,
    analysisMetrics,
  } = useAnalysis();

  const showStepIndicator = ['upload', 'analyzing', 'report'].includes(currentScreen) && currentScreen !== 'comparative_upload' && currentScreen !== 'comparative_report';
  const showMetricsPanel = ['analyzing', 'report'].includes(currentScreen) && analysisMetrics;

  const renderCurrentScreen = () => {
    switch (currentScreen) {
      case 'entry':
        return <EntryStep onSelectWorkflow={selectWorkflow} />;
      case 'narrative':
        return <NarrativeInputStep onNarrativeSubmit={submitNarrative} onBack={goBack} />;
      case 'strategyProposal':
        return <StrategyProposalStep proposals={proposedStrategies} onSelect={selectStrategy} onBack={goBack} />;
      case 'upload':
        return <UploadStep />;
      case 'analyzing':
        return <AnalyzingStep />;
      case 'report':
        return <ReportStep />;
      case 'comparative_upload':
        return <ComparativeUploadStep />;
      case 'comparative_report':
        return <ComparativeReportStep />;
      default:
        return <EntryStep onSelectWorkflow={selectWorkflow} />;
    }
  };

  return (
    <div 
      className="min-h-screen flex flex-col bg-slate-100 font-sans"
      style={{
          transform: currentScreen === 'report' ? 'none' : `scale(${zoomLevel})`,
          transformOrigin: 'top',
          transition: 'transform 0.2s ease-out',
          height: zoomLevel < 1 && currentScreen !== 'report' ? `${100 / zoomLevel}vh` : 'auto',
      }}
    >
      <Header />
      <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className={currentScreen === 'report' ? '' : "max-w-5xl mx-auto"}>
          {showMetricsPanel && <PerformanceMetrics {...analysisMetrics!} />}
          {showStepIndicator && <StepIndicator />}
          <Suspense fallback={<PageLoader />}>
            {renderCurrentScreen()}
            {isManualOpen && <UserManual onClose={() => toggleManual(false)} />}
          </Suspense>
        </div>
      </main>
      <Footer />
      {currentScreen !== 'report' && <ZoomControls />}
    </div>
  );
};

export default App;