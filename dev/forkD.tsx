import { createRoot } from 'react-dom/client';
import '../src/shared/tokens.css';
import '../src/site/site.css';
import { useRevealAll } from '../src/site/lib/hooks';
import HowItWorks from '../src/site/features/HowItWorks';
import KzMap from '../src/site/features/KzMap';
import ScaleTimeline from '../src/site/features/ScaleTimeline';

function Root() {
  useRevealAll();
  return (
    <>
      <HowItWorks />
      <KzMap />
      <ScaleTimeline />
    </>
  );
}
createRoot(document.getElementById('root')!).render(<Root />);
