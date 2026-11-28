import { createRoot } from 'react-dom/client';
import '../shared/tokens.css';
import './site.css';
import './theme.css';
import { initNet, registerSW } from '../shared/net';
import App from './App';

initNet();
registerSW();
createRoot(document.getElementById('root')!).render(<App />);
