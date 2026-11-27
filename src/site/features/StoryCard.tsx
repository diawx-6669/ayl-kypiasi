import { useEffect, useMemo, useRef, useState } from 'react';
import { SEASON_CASES } from '../../game/data/cases';
import { copyText, toast } from '../lib/hooks';
import './st.css';

/** Feature 9 — Story card «Как я раскрыл дело» (9:16 canvas → PNG / copy / share). */

const W = 1080;
const H = 1920;
const DISPLAY = "'Literata Variable', 'Literata', Georgia, serif";
const BODY = "'Onest Variable', 'Onest', system-ui, sans-serif";
const MONO = "'JetBrains Mono Variable', 'JetBrains Mono', monospace";

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (ctx.measureText(t).width > maxW && cur) {
      lines.push(cur);
      cur = w;
    } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

interface CardData {
  name: string;
  caseNo: number;
  caseTitle: string;
  clue: string;
  date: string;
}

function draw(ctx: CanvasRenderingContext2D, d: CardData) {
  const r = rng(7);
  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#081217');
  sky.addColorStop(0.45, '#13272f');
  sky.addColorStop(0.62, '#2c4a4f');
  sky.addColorStop(0.7, '#a8661c');
  sky.addColorStop(0.74, '#13272f');
  sky.addColorStop(1, '#081217');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // stars
  for (let i = 0; i < 140; i++) {
    const x = r() * W;
    const y = r() * H * 0.55;
    const s = r() * 2.4 + 0.6;
    ctx.globalAlpha = 0.3 + r() * 0.7;
    ctx.fillStyle = '#fbf6ec';
    ctx.beginPath();
    ctx.arc(x, y, s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // moon
  const mg = ctx.createRadialGradient(830, 250, 10, 830, 250, 220);
  mg.addColorStop(0, 'rgba(255,213,138,0.55)');
  mg.addColorStop(1, 'rgba(255,213,138,0)');
  ctx.fillStyle = mg;
  ctx.fillRect(600, 20, 460, 460);
  ctx.fillStyle = '#ffe3a8';
  ctx.beginPath();
  ctx.arc(830, 250, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(168,102,28,0.25)';
  for (const [mx, my, mr] of [[810, 230, 12], [852, 268, 9], [838, 226, 6]]) {
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();
  }

  // hills
  const hill = (y: number, amp: number, color: string, ph: number) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 20) ctx.lineTo(x, y + Math.sin(x / 260 + ph) * amp + Math.sin(x / 90 + ph * 2) * amp * 0.25);
    ctx.lineTo(W, H);
    ctx.fill();
  };
  hill(1330, 40, '#1d3a43', 0.4);
  // houses with lit windows
  for (let i = 0; i < 9; i++) {
    const hx = 40 + i * 118 + r() * 30;
    const hw = 80 + r() * 30;
    const hh = 58 + r() * 26;
    const by = 1380 + Math.sin(hx / 260 + 1.1) * 28;
    ctx.fillStyle = '#0d1b22';
    ctx.fillRect(hx, by - hh, hw, hh + 40);
    ctx.beginPath();
    ctx.moveTo(hx - 8, by - hh);
    ctx.lineTo(hx + hw / 2, by - hh - 34);
    ctx.lineTo(hx + hw + 8, by - hh);
    ctx.fill();
    const lit = r() > 0.35;
    if (lit) {
      ctx.shadowColor = '#f2b45a';
      ctx.shadowBlur = 24;
      ctx.fillStyle = '#ffd58a';
    } else ctx.fillStyle = '#24434c';
    ctx.fillRect(hx + hw / 2 - 12, by - hh + 18, 24, 22);
    ctx.shadowBlur = 0;
  }
  hill(1440, 30, '#0d1b22', 1.7);

  // header
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f2b45a';
  ctx.font = `600 30px ${MONO}`;
  ctx.fillText('АУЫЛ ҚҰПИЯСЫ · ТАЙНА АУЛА', 84, 150);
  ctx.fillStyle = '#fbf6ec';
  ctx.font = `600 104px ${DISPLAY}`;
  ctx.fillText('Как я', 84, 290);
  ctx.fillText('раскрыл', 84, 398);
  ctx.fillStyle = '#f2b45a';
  ctx.font = `italic 500 104px ${DISPLAY}`;
  ctx.fillText('дело', 84, 506);

  // paper card
  const cx = 72;
  const cy = 600;
  const cw = W - 144;
  ctx.font = `600 58px ${DISPLAY}`;
  const titleLines = wrap(ctx, d.caseTitle, cw - 112).slice(0, 3);
  ctx.font = `500 46px ${BODY}`;
  const clueLines = wrap(ctx, `«${d.clue}»`, cw - 140).slice(0, 5);
  const cardH = 200 + titleLines.length * 68 + 120 + clueLines.length * 64 + 30;
  ctx.save();
  ctx.translate(W / 2, cy + cardH / 2);
  ctx.rotate(-0.018);
  ctx.translate(-W / 2, -(cy + cardH / 2));
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 50;
  ctx.shadowOffsetY = 24;
  ctx.fillStyle = '#fbf6ec';
  roundRect(ctx, cx, cy, cw, cardH, 18);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  // red top
  ctx.fillStyle = '#b3332a';
  ctx.fillRect(cx, cy, cw, 12);
  // case label
  ctx.fillStyle = '#6f7f80';
  ctx.font = `600 28px ${MONO}`;
  ctx.fillText(`ДЕЛО № ${d.caseNo}   ·   ${d.date}`, cx + 56, cy + 84);
  ctx.fillStyle = '#18272c';
  ctx.font = `600 58px ${DISPLAY}`;
  let y = cy + 164;
  for (const l of titleLines) {
    ctx.fillText(l, cx + 56, y);
    y += 68;
  }
  // divider
  ctx.strokeStyle = 'rgba(24,39,44,0.15)';
  ctx.setLineDash([8, 10]);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx + 56, y - 10);
  ctx.lineTo(cx + cw - 56, y - 10);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#1f6f69';
  ctx.font = `600 28px ${MONO}`;
  ctx.fillText('КЛЮЧЕВАЯ УЛИКА', cx + 56, y + 46);
  ctx.font = `500 46px ${BODY}`;
  ctx.fillStyle = '#18272c';
  y += 120;
  // marker highlight
  for (const l of clueLines) {
    const w = ctx.measureText(l).width;
    ctx.fillStyle = 'rgba(242,180,90,0.55)';
    ctx.fillRect(cx + 52, y + 4, w + 8, 22);
    ctx.fillStyle = '#18272c';
    ctx.fillText(l, cx + 56, y);
    y += 64;
  }
  ctx.restore();

  // stamp
  ctx.save();
  ctx.translate(W - 300, Math.min(1250, cy + cardH - 10));
  ctx.rotate(-0.21);
  ctx.globalAlpha = 0.92;
  ctx.strokeStyle = '#a4241c';
  ctx.fillStyle = '#a4241c';
  ctx.lineWidth = 9;
  roundRect(ctx, -210, -70, 420, 140, 14);
  ctx.stroke();
  ctx.lineWidth = 3;
  roundRect(ctx, -194, -54, 388, 108, 8);
  ctx.stroke();
  ctx.font = `800 70px ${MONO}`;
  ctx.textAlign = 'center';
  ctx.fillText('РАСКРЫТО', 0, 24);
  ctx.restore();
  ctx.textAlign = 'left';

  // detective name
  ctx.fillStyle = '#f2b45a';
  ctx.font = `600 28px ${MONO}`;
  ctx.fillText('СЛЕДОВАТЕЛЬ', 84, 1600);
  ctx.fillStyle = '#fbf6ec';
  ctx.font = `600 76px ${DISPLAY}`;
  ctx.fillText(d.name || 'Аноним', 84, 1690);
  ctx.fillStyle = 'rgba(251,246,236,0.6)';
  ctx.font = `400 32px ${BODY}`;
  ctx.fillText('Нашёл противоречие в тексте — не угадал, а доказал.', 84, 1760);
  // footer
  ctx.fillStyle = 'rgba(251,246,236,0.45)';
  ctx.font = `500 26px ${MONO}`;
  ctx.fillText('Читай · Сверяй · Докажи', 84, 1850);
}

export default function StoryCard() {
  const cases = useMemo(
    () => SEASON_CASES.map((c) => ({ id: c.id, no: c.number, title: c.title, clues: c.resolution.keyCluesSummary })),
    []
  );
  const [name, setName] = useState('Айбек, 8 «Б»');
  const [caseId, setCaseId] = useState(cases[0].id);
  const cur = cases.find((c) => c.id === caseId) || cases[0];
  const [clueIdx, setClueIdx] = useState(0);
  const clue = cur.clues[Math.min(clueIdx, cur.clues.length - 1)];
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const date = useMemo(() => new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' }).toUpperCase(), []);

  useEffect(() => {
    let alive = true;
    const f = document.fonts;
    Promise.all([
      f.load(`600 50px 'Literata Variable'`),
      f.load(`italic 500 50px 'Literata Variable'`),
      f.load(`500 40px 'Onest Variable'`),
      f.load(`600 28px 'JetBrains Mono Variable'`),
    ])
      .catch(() => null)
      .then(() => f.ready)
      .then(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const raf = requestAnimationFrame(() => draw(ctx, { name: name.trim().slice(0, 28), caseNo: cur.no, caseTitle: cur.title, clue, date }));
    return () => cancelAnimationFrame(raf);
  }, [name, cur, clue, date, ready]);

  const text = `Я раскрыл дело №${cur.no} «${cur.title}» в игре «Ауыл құпиясы». Ключевая улика: ${clue}. Не угадал — доказал.`;

  const getBlob = () =>
    new Promise<Blob | null>((res) => {
      const c = canvasRef.current;
      if (!c) return res(null);
      c.toBlob((b) => res(b), 'image/png');
    });

  const save = async () => {
    const b = await getBlob();
    if (!b) return toast('Не удалось создать картинку');
    const url = URL.createObjectURL(b);
    const a = document.createElement('a');
    a.href = url;
    a.download = `auyl-qupiyasy-delo-${cur.no}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast('Карточка сохранена — можно выкладывать в сторис');
  };
  const copy = async () => {
    const ok = await copyText(text);
    toast(ok ? 'Текст скопирован' : 'Не удалось скопировать');
  };
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
  const share = async () => {
    try {
      const b = await getBlob();
      const file = b ? new File([b], `delo-${cur.no}.png`, { type: 'image/png' }) : null;
      if (file && navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], text });
      else await navigator.share({ text });
    } catch {
      /* user cancelled */
    }
  };

  return (
    <section id="story" className="sec sec--night2 st">
      <div className="wrap st-grid">
        <div className="st-form">
          <span className="eyebrow">Поделиться · бөлісу</span>
          <h2 className="h2">
            Карточка <em>«Как я раскрыл дело»</em>
          </h2>
          <p className="lede">
            Гордиться можно не баллом, а доказательством. Ученик собирает карточку для сторис: дело, его ключевая улика,
            печать «РАСКРЫТО». Рисуется прямо в телефоне, без интернета.
          </p>

          <div className="st-fields">
            <label className="st-field">
              <span>Имя или ник</span>
              <input value={name} maxLength={28} onChange={(e) => setName(e.target.value)} placeholder="Айбек, 8 «Б»" />
            </label>
            <label className="st-field">
              <span>Дело</span>
              <select
                value={caseId}
                onChange={(e) => {
                  setCaseId(e.target.value);
                  setClueIdx(0);
                }}
              >
                {cases.map((c) => (
                  <option key={c.id} value={c.id}>
                    №{c.no} · {c.title}
                  </option>
                ))}
              </select>
            </label>
            <fieldset className="st-field st-clues">
              <legend>Ключевая улика</legend>
              {cur.clues.map((c, i) => (
                <label key={c} className={`st-clue ${i === clueIdx ? 'is-on' : ''}`}>
                  <input type="radio" name="st-clue" checked={i === clueIdx} onChange={() => setClueIdx(i)} />
                  <span>{c}</span>
                </label>
              ))}
            </fieldset>
          </div>

          <div className="st-actions">
            <button type="button" className="btn btn-primary" onClick={save}>
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M10 3v10m-4-4 4 4 4-4M4 16h12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Сохранить PNG
            </button>
            <button type="button" className="btn btn-dark" onClick={copy}>
              Скопировать текст
            </button>
            {canShare && (
              <button type="button" className="btn btn-dark" onClick={share}>
                Поделиться
              </button>
            )}
          </div>
        </div>

        <div className="st-phone-wrap">
          <div className="st-phone">
            <canvas ref={canvasRef} width={W} height={H} className="st-canvas" role="img" aria-label={text} />
          </div>
          <p className="st-cap mono">1080 × 1920 · формат сторис</p>
        </div>
      </div>
    </section>
  );
}
