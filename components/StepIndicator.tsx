import React from 'react';
import type { ReportSubStep } from '../types';
import { useNavigationContext } from '../context/AnalysisContext';

interface StepIndicatorProps {
  currentScreen: string;
  reportSubStep: ReportSubStep;
}

const Step: React.FC<{ label: string; stepNumber: number; isActive: boolean; isCompleted: boolean }> = ({ label, stepNumber, isActive, isCompleted }) => {
    const circleClasses = isCompleted
      ? 'bg-blue-600 text-white'
      : isActive
      ? 'border-2 border-blue-500 text-blue-600 animate-pulse'
      : 'border-2 border-slate-300 text-slate-400';
    
    const textClasses = isCompleted || isActive ? 'text-slate-800' : 'text-slate-500';

    return (
        <div className={`flex flex-col sm:flex-row items-center transition-colors duration-300 ${textClasses}`}>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold flex-shrink-0 ${circleClasses}`}>
             {isCompleted ? '✓' : stepNumber}
          </div>
          <span className="ml-0 sm:ml-3 mt-2 sm:mt-0 font-semibold text-xs sm:text-base text-center" dangerouslySetInnerHTML={{ __html: label }}></span>
        </div>
    );
};

const StepIndicator: React.FC = () => {
  const { currentScreen, reportSubStep } = useNavigationContext();
  const steps = ['upload', 'analyzing', 'report'];
  const currentStepIndex = steps.indexOf(currentScreen);
  
  if (currentStepIndex === -1) return null;

  const reportSubStepLabels: Record<ReportSubStep, string> = {
    review: 'Informe (1/5)<br/>Revisión',
    lab: 'Informe<br/>Laboratorio',
    draft: 'Informe (2/5)<br/>Borrador Inicial',
    stress_test: 'Informe (3/5)<br/>Stress Test',
    refine: 'Informe (4/5)<br/>Refinamiento',
  };

  const Connector: React.FC<{ isCompleted: boolean }> = ({ isCompleted }) => (
      <div className={`flex-grow h-1 mx-2 sm:mx-4 rounded ${isCompleted ? 'bg-blue-600' : 'bg-slate-300'} transition-colors duration-300`}></div>
  );

  return (
    <div className="mb-12 p-4 sm:p-6 bg-white rounded-xl border border-slate-200 shadow-lg animate-fade-in">
      <div className="flex items-center justify-between">
        <Step 
            label="Configuración" 
            stepNumber={1} 
            isActive={currentStepIndex === 0}
            isCompleted={currentStepIndex > 0} 
        />
        <Connector isCompleted={currentStepIndex > 0} />
        <Step 
            label="Análisis IA" 
            stepNumber={2} 
            isActive={currentStepIndex === 1}
            isCompleted={currentStepIndex > 1} 
        />
        <Connector isCompleted={currentStepIndex > 1} />
        <Step 
            label={currentStepIndex === 2 ? reportSubStepLabels[reportSubStep] : 'Informe'}
            stepNumber={3} 
            isActive={currentStepIndex === 2}
            isCompleted={currentStepIndex > 2} 
        />
      </div>
    </div>
  );
};

export default StepIndicator;