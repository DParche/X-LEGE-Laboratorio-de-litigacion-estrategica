import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { AnalysisProvider } from './context/AnalysisContext';
import { UIStateProvider } from './hooks/useUIState';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <UIStateProvider>
      <AnalysisProvider>
        <App />
      </AnalysisProvider>
    </UIStateProvider>
  </React.StrictMode>
);