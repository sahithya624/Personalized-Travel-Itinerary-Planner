import React from 'react'
import { motion, useReducedMotion } from 'framer-motion'

/** Full-screen, reusable train crossing used while an itinerary is generated. */
export function SteamTrainTransition({ phase, onCovered, onRevealed }) {
  const reduceMotion = useReducedMotion()
  const crossingDuration = reduceMotion ? 0.15 : 3

  return (
    <motion.div
      className="fixed inset-0 z-[200] overflow-hidden pointer-events-none"
      initial={{ opacity: 1 }}
      animate={{ opacity: phase === 'reveal' ? 0 : 1 }}
      transition={{ duration: reduceMotion ? 0.15 : 0.9, ease: 'easeInOut' }}
      onAnimationComplete={() => {
        if (phase === 'reveal') onRevealed?.()
      }}
      aria-hidden="true"
    >
      <div className="absolute inset-0 bg-slate-950/35 backdrop-blur-[3px]" />

      {/* Atmospheric light and a soft, layered fog veil. */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_70%,rgba(206,230,242,.24),transparent_62%)]" />
      <motion.div
        className="absolute -inset-[18%]"
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: phase === 'covered' || phase === 'reveal' ? 0.98 : 0.36, scale: phase === 'covered' || phase === 'reveal' ? 1.08 : 1 }}
        transition={{ duration: reduceMotion ? 0.15 : phase === 'crossing' ? 1.6 : 0.8, ease: 'easeInOut' }}
        style={{ background: 'radial-gradient(ellipse at 18% 68%, rgba(245,250,252,.8), transparent 35%), radial-gradient(ellipse at 80% 25%, rgba(222,239,247,.76), transparent 38%), radial-gradient(ellipse at 54% 84%, rgba(245,250,252,.8), transparent 42%)' }}
      />

      {/* Track and sleepers */}
      <div className="absolute left-0 right-0 bottom-[16vh] h-14 opacity-95">
        <div className="absolute left-0 right-0 top-3 h-1 bg-gradient-to-r from-transparent via-slate-300 to-transparent shadow-[0_2px_5px_rgba(15,23,42,.65)]" />
        <div className="absolute left-0 right-0 top-8 h-1 bg-gradient-to-r from-transparent via-slate-200 to-transparent shadow-[0_2px_5px_rgba(15,23,42,.65)]" />
        <div className="absolute inset-x-0 top-0 h-12 opacity-60" style={{ backgroundImage: 'repeating-linear-gradient(90deg, transparent 0 25px, rgba(65,48,40,.88) 26px 31px, transparent 32px 52px)' }} />
      </div>

      {(phase === 'crossing' || phase === 'covered') && (
        <motion.div
          className="absolute bottom-[16vh] left-0 w-[min(900px,96vw)] drop-shadow-[0_18px_20px_rgba(10,20,34,.38)]"
          initial={{ x: '-105vw', y: 12, rotate: 1 }}
          animate={{ x: '110vw', y: 0, rotate: 0 }}
          transition={{ duration: crossingDuration, ease: 'linear' }}
          onAnimationComplete={() => { if (phase === 'crossing') onCovered?.() }}
        >
          <div className="relative">
            {phase === 'crossing' && <SteamPuffs reduced={reduceMotion} />}
            <TrainIllustration reduced={reduceMotion} duration={crossingDuration} />
          </div>
        </motion.div>
      )}

      {(phase === 'covered' || phase === 'reveal') && (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_65%,rgba(240,247,250,.94),rgba(220,234,241,.88)_55%,rgba(240,247,250,.96))]" />
      )}
    </motion.div>
  )
}

function TrainIllustration({ reduced, duration }) {
  return (
    <svg viewBox="0 0 900 300" className="block w-full overflow-visible" role="img" aria-label="Vintage red steam train crossing the screen">
      <defs>
        <linearGradient id="train-red" x1="0" x2="0.9" y1="0" y2="1">
          <stop offset="0" stopColor="#d94b42" /><stop offset="1" stopColor="#8f1f25" />
        </linearGradient>
        <linearGradient id="train-black" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#39404a" /><stop offset="1" stopColor="#111821" />
        </linearGradient>
        <linearGradient id="brass" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#f8df8a" /><stop offset="1" stopColor="#ac7324" />
        </linearGradient>
      </defs>
      {/* Passenger carriage */}
      <path d="M505 116h203l35 34v77H505z" fill="url(#train-red)" stroke="url(#brass)" strokeWidth="7" />
      <path d="M522 129h156v44H522z" fill="#202a35" stroke="#e1bb63" strokeWidth="5" />
      {[535, 579, 623, 667].map((x) => <rect key={x} x={x} y="136" width="30" height="30" rx="4" fill="#b9d9e5" stroke="#eed17f" strokeWidth="3" />)}
      <path d="M510 190h216" stroke="#f0ca68" strokeWidth="7" />
      <path d="M720 149h28l18 22v57h-28v-60z" fill="#8d2529" stroke="#e8c568" strokeWidth="5" />
      {/* Locomotive boiler, cab, and cowcatcher */}
      <path d="M250 153h238c29 0 51 22 51 51v23H236v-37c0-20 5-37 14-37z" fill="url(#train-black)" stroke="url(#brass)" strokeWidth="7" />
      <path d="M430 92h79v95h-79z" fill="url(#train-red)" stroke="url(#brass)" strokeWidth="7" />
      <path d="M444 105h49v43h-49z" fill="#b9d9e5" stroke="#edce73" strokeWidth="5" />
      <path d="M279 145c8-45 36-63 81-63h40v85H269z" fill="url(#train-black)" stroke="url(#brass)" strokeWidth="7" />
      <path d="M286 143c11-31 32-44 68-44h41" fill="none" stroke="#67717a" strokeWidth="7" />
      <path d="M264 163h213" stroke="#dfb85d" strokeWidth="8" />
      <circle cx="298" cy="181" r="12" fill="#d9eef3" stroke="#e3ba62" strokeWidth="5" />
      <path d="M228 195l-48 25h63v-25z" fill="#1d2731" stroke="url(#brass)" strokeWidth="6" />
      <path d="M249 215h297" stroke="#e5bd61" strokeWidth="7" />
      {/* Flared smokestack and bright chimney opening */}
      <path d="M290 85h53l-8-15h-37l-8 15z" fill="#151b22" stroke="url(#brass)" strokeWidth="5" />
      <path d="M302 75V39h28v36z" fill="#252d36" stroke="url(#brass)" strokeWidth="5" />
      <ellipse cx="316" cy="39" rx="15" ry="5" fill="#0e141a" stroke="#f0cd70" strokeWidth="3" />
      {/* Coupling */}
      <path d="M542 224h22" stroke="#e3bd6a" strokeWidth="7" />
      {/* Spoked driving wheels with connecting rod */}
      <Wheel x={311} y={220} radius={41} reduced={reduced} duration={duration} />
      <Wheel x={415} y={220} radius={41} reduced={reduced} duration={duration} />
      <Wheel x={507} y={220} radius={30} reduced={reduced} duration={duration} />
      <Wheel x={596} y={229} radius={26} reduced={reduced} duration={duration} />
      <Wheel x={688} y={229} radius={26} reduced={reduced} duration={duration} />
      <motion.g
        style={{ transformOrigin: '311px 220px', transformBox: 'view-box' }}
        animate={reduced ? {} : { rotate: 360 }}
        transition={{ duration: Math.max(0.55, duration * 0.72), repeat: Infinity, ease: 'linear' }}
      >
        <path d="M311 220L415 220" stroke="#e9c66e" strokeWidth="8" strokeLinecap="round" />
        <circle cx="311" cy="220" r="7" fill="#f0d47f" /><circle cx="415" cy="220" r="7" fill="#f0d47f" />
      </motion.g>
      <path d="M255 266h463" stroke="#202936" strokeWidth="9" strokeLinecap="round" />
    </svg>
  )
}

function Wheel({ x, y, radius, reduced, duration }) {
  return (
    <motion.g
      style={{ transformOrigin: `${x}px ${y}px`, transformBox: 'view-box' }}
      animate={reduced ? {} : { rotate: -360 }}
      transition={{ duration: Math.max(0.55, duration * radius / 41), repeat: Infinity, ease: 'linear' }}
    >
      <circle cx={x} cy={y} r={radius} fill="#141a21" stroke="#d6ae57" strokeWidth="7" />
      <circle cx={x} cy={y} r={radius - 9} fill="#252c34" stroke="#f0d27a" strokeWidth="3" />
      {[0, 45, 90, 135].map((angle) => <line key={angle} x1={x} y1={y} x2={x + Math.cos(angle * Math.PI / 180) * (radius - 11)} y2={y + Math.sin(angle * Math.PI / 180) * (radius - 11)} stroke="#c9a85f" strokeWidth="3" />)}
      <circle cx={x} cy={y} r="7" fill="#e7c56b" />
    </motion.g>
  )
}

function SteamPuffs({ reduced }) {
  const puffs = [0, 1, 2, 3, 4]
  return (
    <div className="absolute left-[31%] top-[-155px] h-40 w-52">
      {puffs.map((puff) => (
        <motion.span
          key={puff}
          className="absolute bottom-0 left-0 rounded-full bg-white/80 blur-xl"
          style={{ width: 30 + (puff % 3) * 12, height: 26 + (puff % 3) * 12 }}
          initial={{ x: 0, y: 15, scale: 0.35, opacity: 0 }}
          animate={reduced ? { opacity: 0.3 } : { x: -115 - puff * 15, y: -145 - (puff % 2) * 25, scale: 2.2, opacity: [0, 0.62, 0] }}
          transition={{ duration: 1.6, delay: puff * 0.34, repeat: Infinity, ease: 'easeOut' }}
        />
      ))}
    </div>
  )
}
