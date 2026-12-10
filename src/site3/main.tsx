import { createRoot } from 'react-dom/client';
import '@fontsource-variable/literata/opsz.css';
import '@fontsource-variable/literata/opsz-italic.css';
import '@fontsource-variable/onest/index.css';
import '@fontsource-variable/jetbrains-mono/index.css';
import './site3.css';
import { initNet, registerSW } from '../shared/net';
import App from './App';

initNet();
registerSW();
createRoot(document.getElementById('root')!).render(<App />);
