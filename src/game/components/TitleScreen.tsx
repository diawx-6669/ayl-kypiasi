import { SkillIcon } from '../../shared/SkillIcon';
import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Play, RotateCcw, Globe } from 'lucide-react';
import type { Language } from '../types/game';
import { UI_TEXT } from '../data/i18n';
import { playClick } from '../utils/soundFx';

interface TitleScreenProps {
  playerName: string;
  language: Language;
  hasExistingProgress: boolean;
  soundMuted: boolean;
  onStart: (name: string) => void;
  onToggleLanguage: (lang: Language) => void;
  onOpenReset: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  playerName,
  language,
  hasExistingProgress,
  soundMuted,
  onStart,
  onToggleLanguage,
  onOpenReset,
}) => {
  const [nameInput, setNameInput] = useState(playerName);
  const t = UI_TEXT[language];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName.toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea') {
        if (e.key === 'Enter') {
          e.preventDefault();
          playClick(soundMuted);
          onStart(nameInput.trim() || 'Алихан');
        }
        return;
      }
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        playClick(soundMuted);
        onStart(nameInput.trim() || 'Алихан');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nameInput, onStart, soundMuted]);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gl3d, setGl3d] = useState(false);
  useEffect(() => {
    let alive = true;
    let dispose = () => {};
    let ok = false;
    try {
      const c = document.createElement('canvas');
      ok = !!(c.getContext('webgl2') || c.getContext('webgl')) && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      ok = false;
    }
    if (!ok) return;
    import('../../site3/AulScene')
      .then(async ({ AulScene }) => {
        if (!alive || !canvasRef.current) return;
        const s = new AulScene(canvasRef.current, { mode: 'site', thread: false });
        s.heroShift = -0.2;
        dispose = () => s.dispose();
        s.start();
        await s.load('/models/aul.glb');
        if (alive) setGl3d(true);
      })
      .catch((e) => console.warn('[title 3d]', e));
    return () => {
      alive = false;
      dispose();
    };
  }, []);

  const start = () => {
    playClick(soundMuted);
    onStart(nameInput.trim() || 'Алихан');
  };

  return (
    <div className="ts3 relative flex-1 min-h-0 w-full native-scroll">
      <img src="/img3/aul-night.webp" alt="" className={'ts3-still' + (gl3d ? ' is-hidden' : '')} aria-hidden="true" />
      <canvas ref={canvasRef} className={'ts3-gl' + (gl3d ? ' is-on' : '')} aria-hidden="true" />
      <div className="ts3-scrim" aria-hidden="true" />

      <div className="ts3-top">
        <div className="ts3-lang" role="group" aria-label="Язык">
          <Globe className="w-3.5 h-3.5" aria-hidden="true" />
          {(['ru', 'kk'] as Language[]).map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={language === l}
              className={language === l ? 'is-on' : ''}
              onClick={() => {
                playClick(soundMuted);
                onToggleLanguage(l);
              }}
            >
              {l === 'ru' ? 'RU' : 'ҚАЗ'}
            </button>
          ))}
        </div>
      </div>

      <main className="ts3-main">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} className="ts3-col">
          <div className="ts3-meta">
            <span className="is-red">Сезон 1</span>
            <span>аул Көктал</span>
            <span>7–9 класс</span>
          </div>
          <h1 className="ts3-title" aria-label="Ауыл құпиясы">
            {['Ауыл', 'құпиясы'].map((w, wi) => (
              <span key={w} aria-hidden="true">
                {[...w].map((ch, ci) => (
                  <i key={ci} className="ts3-ch" style={{ '--i': wi * 4 + ci } as React.CSSProperties}>{ch}</i>
                ))}
              </span>
            ))}
          </h1>
          <p className="ts3-sub">
            <em>Здесь побеждает не догадка, а доказательство.</em>
          </p>

          <ol className="ts3-steps">
            <li><SkillIcon kind="eye" /><b>Глаз</b><span>найди факт в документе</span></li>
            <li><SkillIcon kind="compare" /><b>Ум</b><span>сверь время и алиби</span></li>
            <li><SkillIcon kind="proof" /><b>Чутьё</b><span>докажи двумя уликами</span></li>
          </ol>

          <div className="ts3-card">
            <label htmlFor="detective-name">{t.yourNameLabel}</label>
            <div className="ts3-row">
              <input
                id="detective-name"
                type="text"
                maxLength={24}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Алихан"
                autoComplete="off"
              />
              <motion.button type="button" data-start="true" whileTap={{ scale: 0.96 }} onClick={start} className="ts3-cta">
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>{hasExistingProgress ? t.continueGame : t.startGame}</span>
              </motion.button>
            </div>
            {hasExistingProgress && (
              <button
                type="button"
                className="ts3-reset"
                onClick={() => {
                  playClick(soundMuted);
                  onOpenReset();
                }}
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Начать заново
              </button>
            )}
          </div>
        </motion.div>
      </main>

      <footer className="ts3-foot">
        <span>{t.controlHint} · Enter — старт</span>
        <span className="ts3-off"><i />{t.offlineBadge}</span>
      </footer>
    </div>
  );
};
