import React from 'react'

const DEFAULT_COLORS = {
  sand: '#ecd9b4',
  sandWet: '#d9c095',
  sea: '#7fb7c4',
  seaDeep: '#5e9c9c',
  foam: '#f4faf8',
  ink: '#2a2622',
}

const WALKERS = [
  { dir: 'right', duration: 60, offset: 0.1, lane: 0.2, scale: 1.1, color: '#d9715a', kind: 'plain' },
  { dir: 'right', duration: 46, offset: 0.13, lane: 0.12, scale: 0.8, color: '#8a6a9c', kind: 'dog' },
  { dir: 'left', duration: 72, offset: 0.35, lane: 0.55, scale: 0.92, color: '#4f7d8f', kind: 'hat' },
  { dir: 'right', duration: 54, offset: 0.55, lane: 0.75, scale: 0.78, color: '#e0b04a', kind: 'surf' },
  { dir: 'left', duration: 66, offset: 0.7, lane: 0.05, scale: 1.15, color: '#6b8f5a', kind: 'umbrella' },
  { dir: 'right', duration: 80, offset: 0.82, lane: 0.4, scale: 0.72, color: '#c46b8a', kind: 'kid' },
  { dir: 'right', duration: 80, offset: 0.8, lane: 0.42, scale: 0.95, color: '#3f5a7a', kind: 'plain' },
  { dir: 'left', duration: 58, offset: 0.05, lane: 0.85, scale: 0.75, color: '#b5523b', kind: 'plain' },
  { dir: 'left', duration: 50, offset: 0.48, lane: 0.3, scale: 1, color: '#5a5a5a', kind: 'hat' },
  { dir: 'right', duration: 64, offset: 0.92, lane: 0.65, scale: 0.84, color: '#7aa36b', kind: 'kid' },
]

const UMBRELLAS = [
  { x: 14, lane: 0.55, scale: 0.8, canopy: '#d9715a', towel: '#4f7d8f' },
  { x: 31, lane: 0.25, scale: 0.95, canopy: '#3f7fa8', towel: '#e0b04a' },
  { x: 44, lane: 0.7, scale: 0.72, canopy: '#e0b04a', towel: '#c46b8a' },
  { x: 62, lane: 0.35, scale: 0.9, canopy: '#c46b8a', towel: '#7aa36b' },
  { x: 78, lane: 0.6, scale: 0.76, canopy: '#3f7fa8', towel: '#d9715a' },
  { x: 88, lane: 0.2, scale: 1, canopy: '#d9715a', towel: '#4f7d8f' },
]

const PALMS = [
  { x: 3, scale: 1, flip: false },
  { x: 52, scale: 0.82, flip: true },
  { x: 97, scale: 1.05, flip: true },
]

const KEYFRAMES = `
@keyframes bb-walk-right { from { transform: translateX(-5%); } to { transform: translateX(105%); } }
@keyframes bb-walk-left { from { transform: translateX(105%); } to { transform: translateX(-5%); } }
@keyframes bb-swing { 0%, 100% { transform: rotate(22deg); } 50% { transform: rotate(-22deg); } }
@keyframes bb-swing-alt { 0%, 100% { transform: rotate(-22deg); } 50% { transform: rotate(22deg); } }
@keyframes bb-bob { 0%, 50%, 100% { transform: translateY(0); } 25%, 75% { transform: translateY(-.7px); } }
@keyframes bb-wave { from { transform: translateX(0); } to { transform: translateX(-50%); } }
@keyframes bb-lap { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(3px); } }
@keyframes bb-sway { 0%, 100% { transform: rotate(-3deg); } 50% { transform: rotate(3deg); } }
.bb-walk-right { animation-name: bb-walk-right; animation-timing-function: linear; animation-iteration-count: infinite; }
.bb-walk-left { animation-name: bb-walk-left; animation-timing-function: linear; animation-iteration-count: infinite; }
.bb-swing { transform-box: fill-box; animation: bb-swing ease-in-out infinite; }
.bb-swing-alt { transform-box: fill-box; animation: bb-swing-alt ease-in-out infinite; }
.bb-bob { animation: bb-bob linear infinite; }
.bb-wave { animation-name: bb-wave; animation-timing-function: linear; animation-iteration-count: infinite; }
.bb-lap { animation: bb-lap ease-in-out infinite; }
.bb-sway { transform-box: fill-box; transform-origin: 50% 100%; animation-name: bb-sway; animation-timing-function: ease-in-out; animation-iteration-count: infinite; }
@media (prefers-reduced-motion: reduce) { .bb-walk-right, .bb-walk-left, .bb-swing, .bb-swing-alt, .bb-bob, .bb-wave, .bb-lap, .bb-sway { animation-play-state: paused !important; } }
`

/** A self-contained animated shoreline for the bottom of the app. */
export function BeachBorder({
  height = 150,
  walkers = 9,
  speed = 1,
  showWaves = true,
  scenery = true,
  colors,
  className,
  style,
}) {
  const c = { ...DEFAULT_COLORS, ...colors }
  const pace = Math.max(0.1, Number(speed) || 1)
  const stripHeight = Math.max(80, Number(height) || 150)
  const seaHeight = Math.round(stripHeight * 0.3)
  const crowd = WALKERS.slice(0, Math.max(0, Math.min(Number(walkers) || 0, WALKERS.length))).sort((a, b) => b.lane - a.lane)

  return (
    <footer
      aria-hidden="true"
      className={className}
      style={{ position: 'relative', width: '100%', height: stripHeight, flexShrink: 0, overflow: 'hidden', background: c.sand, ...style }}
    >
      <style>{KEYFRAMES}</style>

      <div style={{ position: 'absolute', inset: '0 0 auto', height: seaHeight, background: `linear-gradient(180deg, ${c.sea}, ${c.seaDeep})` }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: '30%', height: 1, background: c.foam, opacity: 0.35 }} />
        {showWaves && (
          <div className="bb-wave" style={{ display: 'flex', position: 'absolute', left: 0, bottom: -2, width: '200%', height: 17, animationDuration: `${8 / pace}s` }}>
            {[0, 1].map((key) => (
              <svg key={key} viewBox="0 0 400 18" preserveAspectRatio="none" style={{ width: '50%', height: '100%', flex: '0 0 50%' }}>
                <path d="M0 7 Q25 1 50 7 T100 7 T150 7 T200 7 T250 7 T300 7 T350 7 T400 7 L400 18 L0 18Z" fill={c.foam} opacity=".92" />
              </svg>
            ))}
          </div>
        )}
      </div>

      <div style={{ position: 'absolute', left: 0, right: 0, top: seaHeight, height: Math.round(stripHeight * 0.12), background: c.sandWet, opacity: 0.66 }} />
      <div className="bb-lap" style={{ position: 'absolute', left: 0, right: 0, top: seaHeight - 3, height: 9, background: `linear-gradient(180deg, ${c.foam}99, transparent)`, animationDuration: `${4 / pace}s` }} />

      {scenery && UMBRELLAS.map((umbrella, index) => (
        <div key={`umbrella-${index}`} style={{ position: 'absolute', left: `${umbrella.x}%`, bottom: Math.round(umbrella.lane * (stripHeight - seaHeight - 30)) + 4, transform: 'translateX(-50%)' }}>
          <Umbrella size={Math.round(stripHeight * 0.34 * umbrella.scale)} canopy={umbrella.canopy} towel={umbrella.towel} />
        </div>
      ))}

      {crowd.map((walker, index) => (
        <div
          key={`walker-${index}`}
          className={walker.dir === 'right' ? 'bb-walk-right' : 'bb-walk-left'}
          style={{ position: 'absolute', left: 0, right: 0, bottom: Math.round(walker.lane * (stripHeight - seaHeight - 26)) + 6, animationDuration: `${walker.duration / pace}s`, animationDelay: `${-walker.offset * (walker.duration / pace)}s` }}
        >
          <div style={{ width: 16 * walker.scale, transform: walker.dir === 'left' ? 'scaleX(-1)' : undefined }}>
            {walker.kind === 'dog' ? <Dog color={walker.color} step={0.4 / pace} scale={walker.scale} /> : <Person walker={walker} step={0.8 / pace} ink={c.ink} />}
          </div>
        </div>
      ))}

      {scenery && PALMS.map((palm, index) => (
        <div key={`palm-${index}`} style={{ position: 'absolute', bottom: 0, left: `${palm.x}%`, transform: `translateX(-50%)${palm.flip ? ' scaleX(-1)' : ''}` }}>
          <Palm height={Math.round(stripHeight * 0.95 * palm.scale)} sway={(5 + index) / pace} />
        </div>
      ))}
    </footer>
  )
}

export default BeachBorder

function Person({ walker, step, ink }) {
  const { scale, color, kind } = walker
  const limbStyle = (animationName, delay = '0s') => ({ animationName, animationDuration: `${step}s`, animationDelay: delay, animationTimingFunction: 'ease-in-out', animationIterationCount: 'infinite', transformOrigin: '50% 0' })
  return (
    <svg className="bb-bob" viewBox="0 0 20 40" width={20 * scale} height={40 * scale} style={{ overflow: 'visible', animationDuration: `${step * 2}s` }}>
      <circle cx="10" cy="6" r="4" fill="#edc7a2" />
      {kind === 'hat' && <path d="M4 5 Q10 -1 16 5Z" fill="#d9ad5f" />}
      <path d="M6 12 Q10 9 14 12 L15 24 L5 24Z" fill={color} />
      <path d="M7 23 L7 31 M13 23 L13 31" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
      <path className="bb-swing" style={limbStyle('bb-swing')} d="M6 14 L2 22" stroke="#edc7a2" strokeWidth="2.2" strokeLinecap="round" />
      <path className="bb-swing-alt" style={limbStyle('bb-swing-alt')} d="M14 14 L18 21" stroke="#edc7a2" strokeWidth="2.2" strokeLinecap="round" />
      <path className="bb-swing-alt" style={limbStyle('bb-swing-alt', `${step / 2}s`)} d="M7 30 L5 38" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
      <path className="bb-swing" style={limbStyle('bb-swing', `${step / 2}s`)} d="M13 30 L15 38" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

function Dog({ color, step, scale }) {
  return (
    <svg className="bb-bob" viewBox="0 0 32 22" width={32 * scale} height={22 * scale} style={{ overflow: 'visible', animationDuration: `${step * 2}s` }}>
      <path d="M6 7 Q11 3 21 7 L25 12 L23 17 L8 17 L5 12Z" fill={color} />
      <circle cx="24" cy="8" r="5" fill={color} /><path d="M21 4 L19 0 L25 4Z" fill={color} />
      <circle cx="26" cy="8" r=".8" fill="#211b18" />
      <path className="bb-swing" d="M9 16 L8 21 M20 16 L21 21" stroke="#392f2a" strokeWidth="2" style={{ animationDuration: `${step}s`, transformOrigin: '50% 0' }} />
      <path d="M6 8 Q1 5 2 2" stroke={color} strokeWidth="2" fill="none" />
    </svg>
  )
}

function Umbrella({ size, canopy, towel }) {
  return (
    <div style={{ position: 'relative', width: size, height: size * 0.82 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: size, height: size * 0.47, borderRadius: '100% 100% 12% 12%', background: `repeating-conic-gradient(from -90deg at 50% 100%, ${canopy} 0deg 28deg, #ffffff88 29deg 31deg, ${canopy} 32deg 60deg)`, clipPath: 'polygon(0 0,100% 0,50% 100%)' }} />
      <div style={{ position: 'absolute', left: '49%', top: size * 0.42, height: size * 0.34, width: 2, background: '#745d47' }} />
      <div style={{ position: 'absolute', bottom: 0, left: '12%', width: '76%', height: size * 0.11, borderRadius: 3, background: towel, transform: 'rotate(-4deg)' }} />
    </div>
  )
}

function Palm({ height, sway }) {
  return (
    <svg className="bb-sway" viewBox="0 0 90 180" width={height * 0.52} height={height} style={{ overflow: 'visible', animationDuration: `${sway}s` }}>
      <path d="M46 180 Q35 126 48 71 Q54 45 51 20" fill="none" stroke="#8c6849" strokeWidth="9" />
      <path d="M43 151 L51 151 M40 128 L52 128 M43 105 L53 105 M47 82 L55 82" stroke="#c29463" strokeWidth="2" />
      <g fill="#3c8b65" stroke="#286b4b" strokeWidth="1.5">
        <path d="M50 25 Q10 2 3 16 Q26 17 49 30Z" />
        <path d="M50 25 Q15 27 8 43 Q31 35 52 30Z" />
        <path d="M50 25 Q29 50 34 64 Q43 43 55 29Z" />
        <path d="M50 25 Q70 -1 85 5 Q71 20 54 30Z" />
        <path d="M50 25 Q79 19 88 34 Q68 35 52 30Z" />
        <path d="M50 25 Q71 46 67 61 Q57 43 48 30Z" />
      </g>
    </svg>
  )
}
