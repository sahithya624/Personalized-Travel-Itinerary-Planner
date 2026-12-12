import { useEffect, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

const MODEL_ID = 'e87fa1e143f84348a915b7fe1376d957'

export const AnimatedWorldMap = ({ className = '', showOverlay = true }) => {
  const prefersReducedMotion = useReducedMotion()
  const [shouldLoadModel, setShouldLoadModel] = useState(false)
  const [modelLoaded, setModelLoaded] = useState(false)
  const embedUrl = `https://sketchfab.com/models/${MODEL_ID}/embed?autostart=1&autospin=${prefersReducedMotion ? 0 : 0.2}&preload=1&transparent=1&ui_controls=0&ui_infos=0&ui_hint=0&ui_help=0&ui_settings=0&ui_inspector=0&ui_annotations=0&ui_vr=0&ui_fullscreen=0&ui_stop=0&ui_watermark=1`

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setShouldLoadModel(true))
    return () => window.cancelAnimationFrame(frame)
  }, [])

  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden bg-slate-950 ${className}`} aria-hidden="true">
      <img
        className="absolute inset-0 h-full w-full object-cover opacity-30"
        src="/images/chibi-travel-adventure.gif"
        alt=""
        loading="eager"
        fetchPriority="high"
      />
      {shouldLoadModel && (
        <iframe
          className="absolute inset-0 h-full w-full transition-opacity duration-700"
          style={{ opacity: modelLoaded ? 0.8 : 0 }}
          src={embedUrl}
          title="Animated low-poly world map"
          allow="autoplay; fullscreen; xr-spatial-tracking"
          loading="eager"
          onLoad={() => setModelLoaded(true)}
          tabIndex={-1}
        />
      )}
      {showOverlay && (
        <>
          <div className="absolute inset-0 bg-gradient-to-br from-slate-950/55 via-slate-950/35 to-slate-950/75" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-slate-950/20" />
        </>
      )}
    </div>
  )
}
