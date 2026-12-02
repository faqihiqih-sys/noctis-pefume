import { createRoot } from 'react-dom/client';
import App from './App';
import './css/react-sections.css';

const rootElement = document.getElementById('noctis-react-sections');

if (!rootElement) {
  throw new Error('React mount element #noctis-react-sections tidak ditemukan.');
}

createRoot(rootElement).render(<App />);