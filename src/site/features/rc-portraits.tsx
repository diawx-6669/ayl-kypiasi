/**
 * Hand-made parametric SVG portraits of the aul residents (shared by
 * ResidentCards and WitnessInterrogation). One style, ~1 KB each, no images.
 */
export type PortraitId =
  | 'maral'
  | 'alma'
  | 'erlan'
  | 'azamat'
  | 'daniyar'
  | 'gulnara'
  | 'beket'
  | 'aigerim'
  | 'nurlan'
  | 'saule';

interface Spec {
  skin: string;
  hair: string;
  style: 'bun' | 'scarf' | 'short' | 'cap' | 'long' | 'kalpak' | 'spiky' | 'kerchief' | 'braid';
  cloth: string;
  cloth2?: string;
  bg: [string, string];
  glasses?: boolean;
  mustache?: boolean;
  beard?: boolean;
  earrings?: boolean;
  age?: 'young' | 'adult' | 'old';
  extra?: 'chalk' | 'whistle' | 'books' | 'keys' | 'ladle' | 'wheel' | 'pen' | 'cane' | 'clipboard' | 'brooch';
  scarf?: string;
}

const P: Record<PortraitId, Spec> = {
  maral: { skin: '#e9b98f', hair: '#c9c2b8', style: 'bun', cloth: '#2f6f5e', cloth2: '#245548', bg: ['#ffe3a8', '#d4923a'], glasses: true, age: 'old', extra: 'brooch' },
  alma: { skin: '#d9a27a', hair: '#3a2a22', style: 'scarf', scarf: '#b3332a', cloth: '#6b4a8a', cloth2: '#563a72', bg: ['#f6d2b8', '#e07a3f'], age: 'old', earrings: true },
  erlan: { skin: '#c98d62', hair: '#2a211c', style: 'cap', cloth: '#5d6b3a', cloth2: '#4a5630', bg: ['#d8e3c0', '#6f7c3d'], mustache: true, age: 'adult', extra: 'keys' },
  azamat: { skin: '#d39a6e', hair: '#1d1816', style: 'short', cloth: '#1f5fa8', cloth2: '#174a85', bg: ['#cfe0f2', '#3c78b8'], age: 'adult', extra: 'whistle' },
  daniyar: { skin: '#dba47c', hair: '#1f1a17', style: 'spiky', cloth: '#2453a3', cloth2: '#1b3f7d', bg: ['#d6e4f7', '#2f6fb7'], age: 'young', extra: 'chalk' },
  gulnara: { skin: '#e2ad84', hair: '#3b2a20', style: 'kerchief', scarf: '#f3eada', cloth: '#c0563a', cloth2: '#a3452c', bg: ['#fbe0cf', '#d4723f'], earrings: true, age: 'adult', extra: 'ladle' },
  beket: { skin: '#c68d64', hair: '#e8e4dc', style: 'kalpak', cloth: '#3e3a5a', cloth2: '#2e2a46', bg: ['#e7dcf7', '#7a5ea8'], beard: true, mustache: true, age: 'old', extra: 'cane' },
  aigerim: { skin: '#ebbd94', hair: '#2b1d16', style: 'braid', cloth: '#7a3e6a', cloth2: '#622f55', bg: ['#f7d9ea', '#b3507f'], age: 'young', glasses: true, extra: 'books' },
  nurlan: { skin: '#c48a5e', hair: '#231c18', style: 'cap', cloth: '#37474f', cloth2: '#29363c', bg: ['#d7e6e3', '#2f8c84'], mustache: true, age: 'adult', extra: 'wheel' },
  saule: { skin: '#e4b088', hair: '#4a3123', style: 'long', cloth: '#1f6f69', cloth2: '#185a55', bg: ['#d6efe9', '#2f8c84'], age: 'adult', earrings: true, extra: 'clipboard' },
};

export function Portrait({ id, size = 120, title }: { id: PortraitId; size?: number; title?: string }) {
  const s = P[id];
  const g = `rp-${id}`;
  const dark = shade(s.skin, -0.12);
  const old = s.age === 'old';
  const young = s.age === 'young';
  return (
    <svg viewBox="0 0 120 140" width={size} height={(size * 140) / 120} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <defs>
        <radialGradient id={`${g}-bg`} cx="50%" cy="38%" r="75%">
          <stop offset="0" stopColor={s.bg[0]} />
          <stop offset="1" stopColor={s.bg[1]} />
        </radialGradient>
        <linearGradient id={`${g}-cl`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={s.cloth} />
          <stop offset="1" stopColor={s.cloth2 || s.cloth} />
        </linearGradient>
      </defs>
      <rect width="120" height="140" fill={`url(#${g}-bg)`} />
      {/* steppe sun rays */}
      <g opacity=".18" stroke="#fff" strokeWidth="2">
        <path d="M60 40 L60 0 M60 40 L100 8 M60 40 L20 8 M60 40 L120 36 M60 40 L0 36" />
      </g>
      {/* long hair behind */}
      {(s.style === 'long' || s.style === 'braid') && (
        <path d="M31 60 C 28 16, 92 16, 89 60 L 92 108 C 76 112, 44 112, 28 108 Z" fill={s.hair} />
      )}
      {/* body */}
      <path d="M8 140 C 12 110, 34 99, 60 99 C 86 99, 108 110, 112 140 Z" fill={`url(#${g}-cl)`} />
      <path d="M48 100 L60 116 L72 100" fill="none" stroke="rgba(0,0,0,.18)" strokeWidth="2" />
      {/* neck */}
      <path d="M51 82 h18 v18 c-6 5 -12 5 -18 0 z" fill={dark} />
      {/* ears */}
      <ellipse cx="34" cy="64" rx="5" ry="7" fill={dark} />
      <ellipse cx="86" cy="64" rx="5" ry="7" fill={dark} />
      {s.earrings && (
        <g fill="#e8c25a">
          <circle cx="34" cy="73" r="2.4" />
          <circle cx="86" cy="73" r="2.4" />
        </g>
      )}
      {/* head */}
      <ellipse cx="60" cy="62" rx="26" ry={young ? 28 : 30} fill={s.skin} />
      {old && (
        <g stroke={shade(s.skin, -0.22)} strokeWidth="1" fill="none" opacity=".6">
          <path d="M44 74 q3 3 6 3 M76 74 q-3 3 -6 3" />
          <path d="M50 48 q10 -3 20 0" />
        </g>
      )}
      {/* cheeks */}
      <circle cx="46" cy="72" r="5" fill="#e8746a" opacity=".22" />
      <circle cx="74" cy="72" r="5" fill="#e8746a" opacity=".22" />
      {/* eyes */}
      <g fill="#231a15">
        <ellipse cx="50" cy="64" rx="2.6" ry={old ? 2 : 3} />
        <ellipse cx="70" cy="64" rx="2.6" ry={old ? 2 : 3} />
      </g>
      <g fill="#fff" opacity=".8">
        <circle cx="51" cy="63" r=".9" />
        <circle cx="71" cy="63" r=".9" />
      </g>
      {/* brows */}
      <g stroke={s.style === 'kalpak' || old ? '#9a948c' : s.hair} strokeWidth="2.2" strokeLinecap="round" fill="none">
        <path d="M45 57 q5 -3 10 0" />
        <path d="M65 57 q5 -3 10 0" />
      </g>
      {/* nose & mouth */}
      <path d="M60 64 q-3 8 0 10 q2 1 3 0" fill="none" stroke={shade(s.skin, -0.25)} strokeWidth="1.6" strokeLinecap="round" />
      {!s.beard && <path d="M53 81 q7 5 14 0" fill="none" stroke="#8a3b2e" strokeWidth="2" strokeLinecap="round" />}
      {s.mustache && <path d="M50 79 q5 -4 10 -1 q5 -3 10 1 q-5 3 -10 1 q-5 2 -10 -1z" fill={s.style === 'kalpak' ? '#e8e4dc' : s.hair} />}
      {s.beard && (
        <path d="M36 70 C 38 96, 54 104, 60 104 C 66 104, 82 96, 84 70 C 78 84, 70 88, 60 88 C 50 88, 42 84, 36 70 Z" fill="#e8e4dc" />
      )}
      {s.glasses && (
        <g fill="rgba(255,255,255,.18)" stroke="#5a3b22" strokeWidth="1.8">
          <circle cx="50" cy="64" r="7" />
          <circle cx="70" cy="64" r="7" />
          <path d="M57 64 h6" />
        </g>
      )}
      {/* hair / headwear */}
      {hairFor(s)}
      {/* extras */}
      {extraFor(s)}
    </svg>
  );
}

function hairFor(s: Spec) {
  switch (s.style) {
    case 'bun':
      return (
        <g fill={s.hair}>
          <circle cx="60" cy="26" r="10" />
          <path d="M33 62 C 30 16, 90 16, 87 62 C 82 46, 70 41, 60 41 C 50 41, 38 46, 33 62 Z" />
        </g>
      );
    case 'scarf':
      return (
        <g>
          <path d="M28 66 C 24 16, 96 16, 92 66 C 90 80, 84 88, 80 92 L 74 70 C 70 46, 50 46, 46 70 L 40 92 C 34 86, 30 78, 28 66 Z" fill={s.scarf} />
          <g fill="#ffe3a8" opacity=".85">
            <circle cx="42" cy="44" r="2" /><circle cx="54" cy="36" r="2" /><circle cx="66" cy="36" r="2" /><circle cx="78" cy="44" r="2" />
            <circle cx="34" cy="60" r="1.6" /><circle cx="86" cy="60" r="1.6" />
          </g>
          <path d="M46 52 C 50 44, 70 44, 74 52" fill="none" stroke={s.hair} strokeWidth="4" />
        </g>
      );
    case 'kerchief':
      return (
        <g>
          <path d="M32 58 C 28 16, 92 16, 88 58 C 78 46, 42 46, 32 58 Z" fill={s.scarf} />
          <path d="M33 56 C 42 50, 78 50, 87 56" fill="none" stroke="#d9c7a3" strokeWidth="2" />
          <path d="M86 50 l10 6 l-6 6 z" fill={s.scarf} />
        </g>
      );
    case 'short':
      return <path d="M33 60 C 30 15, 90 15, 87 60 C 82 44, 70 40, 60 42 C 50 40, 38 44, 33 60 Z" fill={s.hair} />;
    case 'spiky':
      return (
        <path
          d="M33 60 C 30 40, 36 32, 42 30 L 44 22 L 50 29 L 56 20 L 61 28 L 68 20 L 72 29 L 80 24 L 80 33 C 88 38, 90 48, 87 60 C 82 46, 70 42, 60 43 C 50 42, 38 46, 33 60 Z"
          fill={s.hair}
        />
      );
    case 'cap':
      return (
        <g>
          <path d="M33 54 C 31 14, 89 14, 87 54 Z" fill={s.cloth2 || s.cloth} />
          <path d="M30 54 h60 q4 0 4 4 h-68 q0 -4 4 -4z" fill={shade(s.cloth2 || s.cloth, -0.2)} />
          <circle cx="60" cy="24.5" r="2.4" fill={shade(s.cloth, 0.3)} />
          <path d="M36 58 h48" stroke={s.hair} strokeWidth="3" />
        </g>
      );
    case 'kalpak':
      return (
        <g>
          <path d="M32 54 C 40 18, 54 8, 62 6 C 70 10, 82 22, 88 54 Z" fill="#f3eada" />
          <path d="M30 54 C 42 48, 78 48, 90 54 L 90 58 C 78 53, 42 53, 30 58 Z" fill="#1d1816" />
          <path d="M62 8 C 58 20, 56 34, 58 50" fill="none" stroke="#1d1816" strokeWidth="1.6" />
          <path d="M46 30 q6 4 10 0 M66 30 q6 4 10 0" fill="none" stroke="#b3332a" strokeWidth="1.4" />
        </g>
      );
    case 'long':
      return <path d="M32 64 C 28 14, 92 14, 88 64 C 84 46, 74 39, 60 39 C 46 39, 36 46, 32 64 Z" fill={s.hair} />;
    case 'braid':
      return (
        <g fill={s.hair}>
          <path d="M32 64 C 28 14, 92 14, 88 64 C 84 46, 74 39, 60 39 C 46 39, 36 46, 32 64 Z" />
          <path d="M60 38 c-6 0 -10 2 -12 6" stroke="#000" strokeOpacity=".15" fill="none" />
        </g>
      );
  }
}

function extraFor(s: Spec) {
  switch (s.extra) {
    case 'chalk':
      return (
        <g>
          <path d="M18 128 l10 -12 l6 4 l-8 12z" fill="#e04a3a" opacity=".85" />
          <circle cx="24" cy="120" r="1.5" fill="#e04a3a" />
          <circle cx="30" cy="126" r="1.2" fill="#e04a3a" />
          <path d="M56 104 h8" stroke="#fff" strokeWidth="2" opacity=".7" />
        </g>
      );
    case 'whistle':
      return (
        <g>
          <path d="M50 100 L 60 122 L 70 100" fill="none" stroke="#e8e4dc" strokeWidth="1.6" />
          <rect x="55" y="120" width="12" height="7" rx="3" fill="#cfd6db" stroke="#7c878d" />
        </g>
      );
    case 'keys':
      return (
        <g fill="none" stroke="#e8c25a" strokeWidth="2">
          <circle cx="88" cy="124" r="5" />
          <path d="M92 128 l6 6 m-3 -3 l2 -2" />
        </g>
      );
    case 'ladle':
      return <path d="M86 140 L 96 112 m0 0 c-6 -2 -6 -10 2 -10 c8 0 8 8 -2 10" fill="#cfd6db" stroke="#7c878d" strokeWidth="2" />;
    case 'books':
      return (
        <g>
          <rect x="78" y="114" width="26" height="7" rx="1.5" fill="#d4923a" />
          <rect x="80" y="107" width="22" height="7" rx="1.5" fill="#1f6f69" />
          <rect x="76" y="121" width="30" height="8" rx="1.5" fill="#b3332a" />
        </g>
      );
    case 'wheel':
      return (
        <g fill="none" stroke="#e8e4dc" strokeWidth="2.4">
          <circle cx="90" cy="126" r="11" />
          <path d="M79 126 h22 M90 126 v11" />
        </g>
      );
    case 'clipboard':
      return (
        <g>
          <rect x="80" y="110" width="22" height="28" rx="2" fill="#c8a676" />
          <rect x="83" y="115" width="16" height="20" fill="#fffdf7" />
          <path d="M86 120 h10 M86 124 h10 M86 128 h7" stroke="#6f7f80" strokeWidth="1.2" />
        </g>
      );
    case 'cane':
      return <path d="M98 140 L 100 108 q0 -6 6 -6" fill="none" stroke="#8a5a2e" strokeWidth="3" strokeLinecap="round" />;
    case 'brooch':
      return (
        <g>
          <circle cx="44" cy="112" r="4" fill="#e8c25a" />
          <circle cx="44" cy="112" r="1.8" fill="#b3332a" />
        </g>
      );
    case 'pen':
    default:
      return null;
  }
}

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c + (amt < 0 ? c * amt : (255 - c) * amt))));
  const r = f((n >> 16) & 255);
  const g = f((n >> 8) & 255);
  const b = f(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}
