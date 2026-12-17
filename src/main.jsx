import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.jsx';
import './index.css';

if (typeof window !== 'undefined') {
  registerSW({
    immediate: true,
    onOfflineReady() {
      // Service worker precached static shell cleanly
    },
  });
}

createRoot(document.getElementById('root')).render(<App />);
