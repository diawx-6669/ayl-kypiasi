import { createRoot } from 'react-dom/client';
import '../shared/tokens.css';
import './index.css';
import '@fontsource-variable/unbounded/index.css';
import '../shared/village-theme.css';
import './game-v3.css';
import './player.css';
import './village.css';
import { initNet, registerSW } from '../shared/net';
import App from './App.tsx';

initNet();
registerSW();
createRoot(document.getElementById('root')!).render(<App />);
