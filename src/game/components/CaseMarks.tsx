import { BookOpen, Search, Scale, BadgeCheck, Trophy } from 'lucide-react';

const marks = [BookOpen, Search, Scale, BadgeCheck, Trophy];

export function StageMark({ index, done }: { index: number; done: boolean }) {
  const Icon = marks[index] ?? BookOpen;
  return done ? (
    <svg className="stage-check" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="8" fill="#a51a24" />
      <path d="M4 8l3 3 5-6" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" pathLength="1" />
    </svg>
  ) : <Icon size={16} className="stage-mark" aria-hidden="true" />;
}

export function Fingerprint() {
  return (
    <svg className="case-print" viewBox="0 0 56 56" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M4 14V5h9m30 0h9v9M4 42v9h9m30 0h9v-9" opacity=".7" />
      <g className="ridges">
        <path pathLength="1" d="M12 26a16 16 0 0 1 32 0q0 7 2 10" />
        <path pathLength="1" d="M10 36q2-2 2-6M14 40q3-4 3-14a11 11 0 0 1 22 0q0 8 4 15" />
        <path pathLength="1" d="M18 44q4-6 4-17a6 6 0 0 1 12 0q0 11 5 17" />
        <path pathLength="1" d="M23 46q5-8 5-20m1 20 2-6 3 6" />
      </g>
      <path className="print-sweep" d="M5 8h46" stroke="#ffca73" />
    </svg>
  );
}

export function EvidenceLens() {
  return (
    <svg width="22" height="22" viewBox="0 0 26 26" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 3h13l4 4v15H3zM7 8h7M7 12h5M7 16h3" />
      <g className="evidence-lens">
        <circle cx="16" cy="15" r="5" fill="#fff4cd" />
        <path d="m20 19 4 4" strokeWidth="3" />
      </g>
    </svg>
  );
}
