import { createRoot } from 'react-dom/client';
import '../src/shared/tokens.css';
import '../src/site/site.css';
import { initNet } from '../src/shared/net';
import ChatGptDetector from '../src/site/features/ChatGptDetector';
import CompareSlider from '../src/site/features/CompareSlider';
import WitnessInterrogation from '../src/site/features/WitnessInterrogation';
import ResidentCards from '../src/site/features/ResidentCards';

initNet();
const only = new URLSearchParams(location.search).get('only');
createRoot(document.getElementById('root')!).render(
  <main>
    {(!only || only === 'detector') && <ChatGptDetector />}
    {(!only || only === 'compare') && <CompareSlider />}
    {(!only || only === 'witness') && <WitnessInterrogation />}
    {(!only || only === 'residents') && <ResidentCards />}
  </main>
);
