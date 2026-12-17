import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Warm up browser voices list for Web Speech fallback
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.getVoices();
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
