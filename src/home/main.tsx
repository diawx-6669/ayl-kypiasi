import { createRoot } from 'react-dom/client';
import '../shared/tokens.css';
import '../site/site.css';
import '../site/sections/jury.css';
import { initNet, registerSW } from '../shared/net';
import Home from './Home';

initNet();
registerSW();
createRoot(document.getElementById('root')!).render(<Home />);
