import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { CountryProvider } from './lib/CountryContext';
import { FormPreviewProvider } from './lib/FormPreviewContext';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CountryProvider>
      <FormPreviewProvider>
        <App />
      </FormPreviewProvider>
    </CountryProvider>
  </StrictMode>,
);
