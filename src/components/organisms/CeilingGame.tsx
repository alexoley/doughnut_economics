import { useId, useState } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import { fmt } from '../../lib/format';

type Zone = 'hole' | 'safe' | 'over';

export function zoneFor(p: number): Zone {
  if (p < 30) return 'hole';
  if (p > 70) return 'over';
  return 'safe';
}

const TREE_X = [70, 130, 190, 420, 470, 520, 600, 660];
const FISH = [
  [140, 380],
  [260, 395],
  [380, 378],
  [520, 392],
  [640, 382],
];

/**
 * "Find the dough": one slider for how much we take from the planet.
 * Too little — houses go dark (the hole). Too much — smoke, heat, the forest
 * and the fish disappear (overshoot). The middle is the safe and just space.
 */
export function CeilingGame() {
  const { t } = useI18n();
  const g = t.why.game;
  const id = useId();
  const [p, setP] = useState(50);
  const zone = zoneFor(p);

  const zoneLabel = zone === 'hole' ? g.zoneHole : zone === 'safe' ? g.zoneSafe : g.zoneOver;
  const message = zone === 'hole' ? g.msgHole : zone === 'safe' ? g.msgSafe : g.msgOver;

  const overAmount = Math.max(0, (p - 70) / 30); // 0..1
  const treesLeft = zone === 'over' ? Math.round(TREE_X.length * (1 - overAmount)) : TREE_X.length;
  const fishLeft = zone === 'over' ? Math.round(FISH.length * (1 - overAmount)) : FISH.length;
  const sky = zone === 'hole' ? '#8fb3cf' : zone === 'safe' ? '#bfe6f5' : '#d4bf98';
  const hills = zone === 'over' ? '#b8a46c' : '#7cc49e';
  const windows = zone === 'hole' ? '#2b384c' : '#ffd36a';
  const smokeCount = p > 45 ? Math.round((p - 45) / 9) : 0;

  return (
    <div className="kid-panel rounded-[2rem] p-5 sm:p-8">
      <h3 className="text-[1.6rem] font-extrabold">{g.title}</h3>
      <p className="mt-2 text-[1.1rem]">{g.intro}</p>

      <svg
        direction="ltr"
        viewBox="0 0 800 420"
        role="img"
        aria-label={fmt(g.sceneLabel, { state: `${zoneLabel}. ${message}` })}
        className="mt-6 h-auto w-full overflow-hidden rounded-3xl"
      >
        <rect width="800" height="420" fill={sky} style={{ transition: 'fill .6s' }} />
        {/* sun grows and reddens as we overshoot */}
        <circle
          cx="690"
          cy="80"
          r={38 + overAmount * 22}
          fill={zone === 'over' ? '#f08a3c' : '#ffd24d'}
          style={{ transition: 'all .6s' }}
        />
        {/* birds only when nature is healthy */}
        {zone !== 'over' && (
          <g className="drift" fill="none" stroke="#24405e" strokeWidth="3" strokeLinecap="round">
            <path d="M210 90 q10 -10 20 0 q10 -10 20 0" />
            <path d="M270 120 q8 -8 16 0 q8 -8 16 0" />
            <path d="M330 80 q9 -9 18 0 q9 -9 18 0" />
          </g>
        )}
        <path d="M0 300 Q150 210 300 270 T600 250 T800 270 V420 H0 Z" fill={hills} style={{ transition: 'fill .6s' }} />
        {/* trees */}
        {TREE_X.map((x, i) =>
          i < treesLeft ? (
            <g key={x} transform={`translate(${x} ${248 + (i % 3) * 8})`}>
              <rect x="-4" y="10" width="8" height="26" fill="#7a5a3a" />
              <circle cy="0" r="20" fill="#2f8f62" />
            </g>
          ) : (
            <rect key={x} x={x - 4} y={268 + (i % 3) * 8} width="8" height="12" fill="#7a5a3a" />
          ),
        )}
        {/* houses */}
        {[250, 310, 370].map((x) => (
          <g key={x} transform={`translate(${x} 262)`}>
            <rect width="46" height="40" fill="#f4efe4" stroke="#24405e" strokeWidth="2" />
            <path d="M-4 0 L23 -22 L50 0 Z" fill="#c8553d" />
            <rect x="8" y="10" width="12" height="12" fill={windows} style={{ transition: 'fill .4s' }} />
            <rect x="26" y="10" width="12" height="12" fill={windows} style={{ transition: 'fill .4s' }} />
          </g>
        ))}
        {/* factory with smoke */}
        <g transform="translate(560 232)">
          <rect width="70" height="60" fill="#8392a3" />
          <rect x="44" y="-44" width="14" height="44" fill="#6b7a8c" />
          {Array.from({ length: smokeCount }).map((_, i) => (
            <circle
              key={i}
              cx={51 + ((i * 7) % 14) - 7}
              cy={-56}
              r={8 + i * 1.5}
              fill="#5d6470"
              opacity="0.6"
              className="smoke"
              style={{ animationDelay: `${i * 0.55}s` }}
            />
          ))}
        </g>
        {/* river and fish */}
        <rect y="360" width="800" height="60" fill={zone === 'over' ? '#7f9fae' : '#4fa3d4'} style={{ transition: 'fill .6s' }} />
        {FISH.map(([x, y], i) =>
          i < fishLeft ? (
            <g key={x} transform={`translate(${x} ${y})`}>
              <ellipse rx="14" ry="7" fill="#ffb347" />
              <path d="M12 0 l10 -7 v14 z" fill="#ffb347" />
            </g>
          ) : null,
        )}
        {/* thermometer */}
        <g transform="translate(752 150)">
          <rect x="-8" y="0" width="16" height="130" rx="8" fill="#fff" stroke="#24405e" strokeWidth="2" />
          <rect x="-4" y={126 - p * 1.1} width="8" height={p * 1.1} rx="4" fill={zone === 'over' ? '#d4567a' : '#e39b45'} />
          <circle cy="138" r="13" fill={zone === 'over' ? '#d4567a' : '#e39b45'} stroke="#24405e" strokeWidth="2" />
        </g>
      </svg>

      {/* zone scale */}
      <div className="mt-6" aria-hidden="true">
        <div className="flex h-3 overflow-hidden rounded-full">
          <span className="w-[30%] bg-short-fill" />
          <span className="ms-[2px] w-[40%] bg-dough" />
          <span className="ms-[2px] w-[30%] bg-over-fill" />
        </div>
        <div className="mt-1.5 grid grid-cols-[30%_40%_30%] text-center text-[0.85rem] font-bold">
          <span>{g.zoneHole}</span>
          <span>{g.zoneSafe}</span>
          <span>{g.zoneOver}</span>
        </div>
      </div>

      <label htmlFor={id} className="mt-5 block text-[1.05rem] font-bold">
        {g.sliderLabel}
      </label>
      <div className="mt-1 flex items-center gap-3">
        <span className="text-[0.9rem] font-semibold">{g.less}</span>
        <input
          id={id}
          type="range"
          min={0}
          max={100}
          value={p}
          onChange={(e) => setP(Number(e.target.value))}
          aria-valuetext={`${p}% — ${zoneLabel}`}
          className="h-12 flex-1 accent-[var(--c-dough-deep)]"
        />
        <span className="text-[0.9rem] font-semibold">{g.more}</span>
      </div>
      <p
        aria-live="polite"
        className={`mt-4 rounded-2xl p-4 text-[1.15rem] font-semibold ${
          zone === 'safe' ? 'bg-dough/20' : zone === 'hole' ? 'bg-short-fill/25' : 'bg-over-fill/20'
        }`}
      >
        <span aria-hidden="true" className="me-2">{zone === 'safe' ? '🍩' : zone === 'hole' ? '🕯️' : '🔥'}</span>
        {zoneLabel}: {message}
      </p>
    </div>
  );
}
