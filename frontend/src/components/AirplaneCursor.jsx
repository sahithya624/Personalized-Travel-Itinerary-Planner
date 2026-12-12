import React, { useEffect, useRef } from 'react'

/** Replaces the desktop pointer with a small airplane that follows its direction. */
export function AirplaneCursor() {
  const planeRef = useRef(null)

  useEffect(() => {
    const media = window.matchMedia('(hover: hover) and (pointer: fine)')
    if (!media.matches) return undefined

    const plane = planeRef.current
    let frame = 0
    let lastX = window.innerWidth / 2
    let lastY = window.innerHeight / 2
    let visible = false

    const move = (event) => {
      if (event.pointerType === 'touch') return
      const x = event.clientX
      const y = event.clientY
      const dx = x - lastX
      const dy = y - lastY
      const angle = Math.atan2(dy, dx) * (180 / Math.PI)
      lastX = x
      lastY = y
      if (!visible) {
        visible = true
        plane.style.opacity = '1'
      }
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        plane.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${angle + 25}deg)`
      })
    }
    const hide = () => { plane.style.opacity = '0'; visible = false }
    const show = (event) => { if (event.pointerType !== 'touch') move(event) }

    document.body.classList.add('airplane-cursor-enabled')
    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerleave', hide)
    document.addEventListener('pointerenter', show)

    return () => {
      cancelAnimationFrame(frame)
      document.body.classList.remove('airplane-cursor-enabled')
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', hide)
      document.removeEventListener('pointerenter', show)
    }
  }, [])

  return (
    <div ref={planeRef} className="airplane-cursor" aria-hidden="true">
      <svg viewBox="0 0 32 32" width="30" height="30" fill="none">
        <path d="M2.5 16.7 28.2 5.3c1.2-.5 2.4.7 1.8 1.9L18.7 32.5c-.5 1-1.9.8-2.2-.3l-3.1-10.2-10.6-3c-1.1-.3-1.3-1.8-.3-2.3Z" fill="#f8fdff" stroke="#277aa9" strokeWidth="1.8" strokeLinejoin="round" transform="translate(0 -3)" />
        <path d="m13.7 22 7.7-8.2" stroke="#72b8dc" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
      <span />
    </div>
  )
}

export default AirplaneCursor
