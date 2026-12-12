import React, { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { Plane } from 'lucide-react'

const TransitionContext = createContext(null)
const MotionLink = motion(Link)

const cloudStyles = [
  { width: '88vw', height: '68vh', left: '-24vw', top: '-24vh', rest: { x: '-60vw', y: '-50vh' }, reveal: { x: '-115vw', y: '-65vh' } },
  { width: '92vw', height: '70vh', right: '-32vw', top: '-8vh', rest: { x: '75vw', y: '-40vh' }, reveal: { x: '120vw', y: '-60vh' } },
  { width: '110vw', height: '65vh', left: '-5vw', bottom: '-38vh', rest: { x: '12vw', y: '65vh' }, reveal: { x: '20vw', y: '90vh' } },
  { width: '82vw', height: '62vh', left: '-42vw', bottom: '-16vh', rest: { x: '-75vw', y: '55vh' }, reveal: { x: '-120vw', y: '70vh' } },
]

export const PageTransitionProvider = ({ children }) => {
  const navigate = useNavigate()
  const prefersReducedMotion = useReducedMotion()
  const [transition, setTransition] = useState(null)
  const transitionLock = useRef(false)
  const timers = useRef(new Set())

  const schedule = useCallback((callback, delay) => {
    const timer = window.setTimeout(() => {
      timers.current.delete(timer)
      callback()
    }, delay)
    timers.current.add(timer)
  }, [])

  useEffect(() => () => {
    timers.current.forEach((timer) => window.clearTimeout(timer))
    timers.current.clear()
  }, [])

  const beginTransition = useCallback((to, origin, sourceId) => {
    if (transitionLock.current) return
    transitionLock.current = true

    if (prefersReducedMotion) {
      setTransition({ phase: 'reduced-cover', sourceId })
      schedule(() => {
        navigate(to)
        setTransition({ phase: 'reduced-reveal' })
      }, 120)
      schedule(() => {
        setTransition(null)
        transitionLock.current = false
      }, 360)
      return
    }

    const width = window.innerWidth
    const height = window.innerHeight
    const destination = { x: width * 0.78, y: height * 0.2 }
    const path = `M ${origin.x} ${origin.y} C ${origin.x + width * 0.18} ${origin.y - height * 0.28}, ${width * 0.56} ${height * 0.62}, ${destination.x} ${destination.y}`
    setTransition({ phase: 'takeoff', origin, destination, path, width, height, sourceId })

    schedule(() => setTransition((current) => current && ({ ...current, phase: 'flight' })), 260)
    schedule(() => setTransition((current) => current && ({ ...current, phase: 'cover' })), 1510)
    schedule(() => {
      navigate(to)
      setTransition((current) => current && ({ ...current, phase: 'reveal' }))
    }, 2260)
    schedule(() => {
      setTransition(null)
      transitionLock.current = false
    }, 3290)
  }, [navigate, prefersReducedMotion, schedule])

  const contextValue = {
    beginTransition,
    isTransitioning: Boolean(transition),
    isRevealing: transition?.phase === 'reveal' || transition?.phase === 'reduced-reveal',
    activeSourceId: transition?.sourceId,
  }

  return (
    <TransitionContext.Provider value={contextValue}>
      {children}
      {transition && <PageTransitionOverlay transition={transition} prefersReducedMotion={prefersReducedMotion} />}
    </TransitionContext.Provider>
  )
}

export const usePageTransition = () => {
  const context = useContext(TransitionContext)
  if (!context) throw new Error('usePageTransition must be used inside PageTransitionProvider')
  return context
}

export const PageTransitionLink = ({ to, onClick, children, ...props }) => {
  const { beginTransition, isTransitioning, activeSourceId } = usePageTransition()
  const prefersReducedMotion = useReducedMotion()
  const id = useId()

  const handleClick = (event) => {
    onClick?.(event)
    if (event.defaultPrevented) return
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

    event.preventDefault()
    if (isTransitioning) return

    const rect = event.currentTarget.getBoundingClientRect()
    beginTransition(to, { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }, id)
  }

  return (
    <MotionLink
      {...props}
      to={to}
      onClick={handleClick}
      aria-disabled={isTransitioning || undefined}
      animate={activeSourceId === id && !prefersReducedMotion ? { scale: 0.35, opacity: 0.15 } : { scale: 1, opacity: 1 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.24, ease: 'easeInOut' }}
      whileTap={!prefersReducedMotion && !isTransitioning ? { scale: 0.94 } : undefined}
    >
      {children}
    </MotionLink>
  )
}

const PageTransitionOverlay = ({ transition, prefersReducedMotion }) => {
  if (transition.phase.startsWith('reduced-')) {
    return (
      <div className="fixed inset-0 z-[100] bg-sky-100/95" aria-hidden="true" />
    )
  }

  const phase = transition.phase
  const origin = transition.origin
  const destination = transition.destination
  const width = transition.width
  const height = transition.height
  const x = origin ? [origin.x, origin.x + width * 0.18, width * 0.5, destination.x] : []
  const y = origin ? [origin.y, origin.y - height * 0.24, height * 0.58, destination.y] : []

  return (
    <motion.div
      className="pointer-events-none fixed inset-0 z-[100] overflow-hidden"
      aria-hidden="true"
      initial={{ backgroundColor: 'rgba(186, 230, 253, 0)' }}
      animate={{ backgroundColor: phase === 'cover' ? 'rgba(186, 230, 253, 0.94)' : 'rgba(186, 230, 253, 0)' }}
      transition={{ duration: phase === 'cover' ? 0.72 : 0.5, ease: 'easeInOut' }}
    >
      {phase === 'flight' && transition.path && (
        <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
          <defs>
            <linearGradient id="flight-trail" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#e0f2fe" stopOpacity="0.9" />
            </linearGradient>
          </defs>
          <motion.path
            d={transition.path}
            fill="none"
            stroke="url(#flight-trail)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray="3 11"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.15, ease: 'easeInOut' }}
          />
        </svg>
      )}

      {phase !== 'cover' && phase !== 'reveal' && origin && (
        <motion.div
          className="absolute z-20 text-sky-100 drop-shadow-[0_8px_18px_rgba(14,116,144,0.45)]"
          initial={{ x: origin.x - 14, y: origin.y - 14, scale: 0.35, opacity: 0, rotate: -8 }}
          animate={phase === 'flight'
            ? { x, y, scale: [0.55, 0.8, 1.1, 1.25], opacity: [1, 1, 1, 0.95], rotate: [-8, -12, -18, -25] }
            : { x: origin.x - 14, y: origin.y - 14, scale: 0.55, opacity: 1, rotate: -8 }}
          transition={phase === 'flight'
            ? { duration: 1.25, ease: 'easeInOut' }
            : { duration: 0.22, ease: 'easeOut' }}
        >
          <Plane className="h-8 w-8 fill-sky-300 stroke-white" />
        </motion.div>
      )}

      {cloudStyles.map((style, index) => {
        const { rest, reveal, ...position } = style
        const covered = phase === 'cover'
        const leaving = phase === 'reveal'
        return (
          <motion.div
            key={index}
            className="journey-transition-cloud absolute"
            style={position}
            initial={{ ...rest, scale: 0.9, opacity: 0 }}
            animate={covered
              ? { x: 0, y: 0, scale: 1.08, opacity: 1 }
              : leaving
                ? { ...reveal, scale: 1.12, opacity: 0 }
                : { ...rest, scale: 0.9, opacity: 0 }}
            transition={{ duration: covered ? 0.95 : 0.9, delay: covered ? index * 0.08 : leaving ? index * 0.05 : 0, ease: 'easeInOut' }}
          />
        )
      })}
    </motion.div>
  )
}
