import { Component, lazy, Suspense, type ComponentType, type LazyExoticComponent, type ReactNode } from 'react';
import { SiteBar, NetBanner } from '../shared/SiteBar';
import { useRevealAll } from './lib/hooks';
import Pisa from './sections/Pisa';
import CaseFile from './sections/CaseFile';
import AulRestore from './sections/AulRestore';
import OfflineProof from './sections/OfflineProof';
import Finale from './sections/Finale';
import JuryMode from './sections/JuryMode';

const L = (f: () => Promise<{ default: ComponentType }>) => lazy(f);
const HowItWorks = L(() => import('./features/HowItWorks'));
const ChatGptDetector = L(() => import('./features/ChatGptDetector'));
const CompareSlider = L(() => import('./features/CompareSlider'));
const WitnessInterrogation = L(() => import('./features/WitnessInterrogation'));
const ResidentCards = L(() => import('./features/ResidentCards'));
const DailyCase = L(() => import('./features/DailyCase'));
const StoryCard = L(() => import('./features/StoryCard'));
const Newspaper = L(() => import('./features/Newspaper'));
const TeacherTools = L(() => import('./features/TeacherTools'));
const DinnerQuestion = L(() => import('./features/DinnerQuestion'));
const KzMap = L(() => import('./features/KzMap'));
const ScaleTimeline = L(() => import('./features/ScaleTimeline'));

/** One broken feature must never take the landing down. */
class Guard extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(e: unknown) {
    console.warn('[feature disabled]', e);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function Lz({ C }: { C: LazyExoticComponent<ComponentType> }) {
  return (
    <Guard>
      <Suspense fallback={<div style={{ minHeight: '60vh' }} />}>
        <C />
      </Suspense>
    </Guard>
  );
}

export default function App() {
  useRevealAll();
  return (
    <>
      <a className="skip-link" href="#main">К содержанию</a>
      <SiteBar current="features" extra={<JuryMode.Button />} />
      <main id="main">
        <section id="hero" className="sec sec--night feat-intro">
          <div className="wrap">
            <h1 className="h1 hero-title">20 возможностей</h1>
            <p className="lede">Всё, что умеет «Ауыл құпиясы», в одном месте: живые демо для ученика, учителя и родителей. Нажмите «Режим жюри», чтобы пройти тур за 90 секунд.</p>
          </div>
        </section>
        <Pisa />
        <CaseFile />
        <Lz C={HowItWorks} />
        <Lz C={ChatGptDetector} />
        <Lz C={CompareSlider} />
        <Lz C={WitnessInterrogation} />
        <AulRestore />
        <Lz C={ResidentCards} />
        <Lz C={DailyCase} />
        <Lz C={StoryCard} />
        <Lz C={Newspaper} />
        <Lz C={TeacherTools} />
        <Lz C={DinnerQuestion} />
        <OfflineProof />
        <Lz C={KzMap} />
        <Lz C={ScaleTimeline} />
        <Finale />
      </main>
      <JuryMode.Overlay />
      <NetBanner />
    </>
  );
}
