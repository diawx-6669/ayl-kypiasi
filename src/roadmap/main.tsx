import { createRoot } from 'react-dom/client';
import '../shared/tokens.css';
import '../site/site.css';
import { initNet, registerSW } from '../shared/net';
import Roadmap from './Roadmap';

initNet();
registerSW();
createRoot(document.getElementById('root')!).render(<Roadmap />);
