import type React from "react";
import { createRoot } from 'react-dom/client';
import '../src/shared/tokens.css';
import '../src/site/site.css';
import DailyCase from '../src/site/features/DailyCase';
import StoryCard from '../src/site/features/StoryCard';
import Newspaper from '../src/site/features/Newspaper';
import TeacherTools from '../src/site/features/TeacherTools';
import DinnerQuestion from '../src/site/features/DinnerQuestion';

const only = new URLSearchParams(location.search).get('only');
const all: Record<string, () => React.JSX.Element> = { DailyCase, StoryCard, Newspaper, TeacherTools, DinnerQuestion };
function Root() {
  return <>{Object.entries(all).filter(([k]) => !only || k === only).map(([k, C]) => <C key={k} />)}</>;
}
createRoot(document.getElementById('root')!).render(<Root />);
