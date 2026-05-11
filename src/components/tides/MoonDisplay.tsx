'use client'

import { useEffect, useRef, useState } from 'react'

interface MoonDisplayProps {
  phase: number        // 0–1 (0=new, 0.5=full)
  illumination: number // 0–100 %
  phaseName: string
  size?: number
}

function moonLitPath(phase: number, r: number): string {
  const cx = r
  const cy = r

  if (phase < 0.01 || phase > 0.99) return ''
  if (Math.abs(phase - 0.5) < 0.01) {
    return `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx - 0.001} ${cy - r} Z`
  }

  const waxing = phase < 0.5
  const k = Math.cos(Math.PI * 2 * (waxing ? phase : 1 - phase))
  const termR = Math.abs(k) * r

  if (termR < 0.5) {
    return waxing
      ? `M ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${cx} ${cy + r} L ${cx} ${cy - r} Z`
      : `M ${cx} ${cy - r} A ${r} ${r} 0 0 0 ${cx} ${cy + r} L ${cx} ${cy - r} Z`
  }

  const termSweep = waxing
    ? (k > 0 ? 0 : 1)
    : (k > 0 ? 1 : 0)

  return waxing
    ? `M ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${cx} ${cy + r} A ${termR} ${r} 0 0 ${termSweep} ${cx} ${cy - r} Z`
    : `M ${cx} ${cy - r} A ${r} ${r} 0 0 0 ${cx} ${cy + r} A ${termR} ${r} 0 0 ${termSweep} ${cx} ${cy - r} Z`
}

function easeInOut(t: number) {
  return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t
}

export default function MoonDisplay({ phase, illumination, phaseName, size = 120 }: MoonDisplayProps) {
  const r = size / 2
  const [displayPhase, setDisplayPhase] = useState(phase)
  const [visible, setVisible] = useState(false)
  const animRef = useRef<number | null>(null)
  const prevPhaseRef = useRef(phase)

  // Fade in on mount
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 30)
    return () => clearTimeout(t)
  }, [])

  // Animate phase transitions when prop changes
  useEffect(() => {
    if (animRef.current) cancelAnimationFrame(animRef.current)
    const startPhase = prevPhaseRef.current
    const targetPhase = phase
    if (Math.abs(startPhase - targetPhase) < 0.005) {
      setDisplayPhase(phase)
      prevPhaseRef.current = phase
      return
    }

    const startTime = performance.now()
    const duration = 500

    const animate = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1)
      const eased = easeInOut(progress)
      setDisplayPhase(startPhase + (targetPhase - startPhase) * eased)
      if (progress < 1) {
        animRef.current = requestAnimationFrame(animate)
      } else {
        prevPhaseRef.current = targetPhase
      }
    }

    animRef.current = requestAnimationFrame(animate)
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current) }
  }, [phase])

  const litPath = moonLitPath(displayPhase, r * 0.92)
  const isNewMoon = displayPhase < 0.01 || displayPhase > 0.99
  const isFullMoon = illumination > 90
  const clipId = `moon-clip-${size}`

  return (
    <div
      className="flex flex-col items-center gap-3"
      style={{ opacity: visible ? 1 : 0, transform: visible ? 'scale(1)' : 'scale(0.92)', transition: 'opacity 0.4s ease, transform 0.4s ease' }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-label={`Moon: ${phaseName}`}>
        <defs>
          <clipPath id={clipId}>
            <circle cx={r} cy={r} r={r * 0.92} />
          </clipPath>
          {/* Full moon radial glow */}
          {isFullMoon && (
            <radialGradient id={`glow-${size}`} cx="50%" cy="50%" r="50%">
              <stop offset="70%" stopColor="#e8e4d0" stopOpacity="0" />
              <stop offset="100%" stopColor="#e8e4d0" stopOpacity="0.25" />
            </radialGradient>
          )}
        </defs>

        {/* Animated outer glow for full moon */}
        {isFullMoon && (
          <circle cx={r} cy={r} r={r} fill={`url(#glow-${size})`}>
            <animate attributeName="r" values={`${r};${r * 1.12};${r}`} dur="3s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.6;1;0.6" dur="3s" repeatCount="indefinite" />
          </circle>
        )}

        {/* Dark base */}
        <circle cx={r} cy={r} r={r * 0.92} fill="#0f1a2e" />

        {/* Lit portion */}
        {!isNewMoon && litPath && (
          <path d={litPath} fill="#e8e4d0" clipPath={`url(#${clipId})`} />
        )}

        {/* Subtle crater texture on lit side */}
        {illumination > 25 && !isNewMoon && (
          <g clipPath={`url(#${clipId})`} opacity={0.12}>
            <circle cx={r * 0.72} cy={r * 0.76} r={r * 0.09} fill="#b0a890" />
            <circle cx={r * 1.18} cy={r * 0.62} r={r * 0.055} fill="#b0a890" />
            <circle cx={r * 0.88} cy={r * 1.18} r={r * 0.075} fill="#b0a890" />
            <circle cx={r * 1.08} cy={r * 1.08} r={r * 0.045} fill="#b0a890" />
            <circle cx={r * 0.6}  cy={r * 1.0}  r={r * 0.035} fill="#b0a890" />
          </g>
        )}

        {/* Rim highlight */}
        <circle cx={r} cy={r} r={r * 0.92} fill="none" stroke="#ffffff" strokeWidth={0.6} opacity={0.1} />
      </svg>

      <div className="text-center" style={{ transition: 'opacity 0.3s ease' }}>
        <p className="text-sm font-medium text-sand-100">{phaseName}</p>
        <p className="text-xs text-sand-300">{illumination}% illuminated</p>
      </div>
    </div>
  )
}
