'use client'

import { useEffect, useRef, useState } from 'react'
import type { TidePoint } from '@/app/api/tides/day/route'

interface HiLo { minutes: number; height: number; type: string }

interface TideChartProps {
  stationId: string
  date: string           // YYYY-MM-DD
  lowTideMinutes?: number // minutes from midnight of the low tide (for window overlay)
  isNegative?: boolean
}

const W = 600
const H = 180
const PAD = { top: 20, right: 16, bottom: 32, left: 40 }
const CHART_W = W - PAD.left - PAD.right
const CHART_H = H - PAD.top - PAD.bottom

const SHOW_FROM = -60   // start 1h before midnight for context
const SHOW_TO   = 1500  // end 1h after next midnight

function toX(minutes: number): number {
  return PAD.left + ((minutes - SHOW_FROM) / (SHOW_TO - SHOW_FROM)) * CHART_W
}
function toY(h: number, minH: number, maxH: number): number {
  return PAD.top + CHART_H - ((h - minH) / (maxH - minH)) * CHART_H
}

function buildPath(points: TidePoint[], minH: number, maxH: number): string {
  if (!points.length) return ''
  const visible = points.filter((p) => p.minutes >= SHOW_FROM && p.minutes <= SHOW_TO)
  if (!visible.length) return ''
  return visible.map((p, i) => {
    const x = toX(p.minutes)
    const y = toY(p.height, minH, maxH)
    return i === 0 ? `M ${x} ${y}` : `L ${x} ${y}`
  }).join(' ')
}

function buildAreaPath(points: TidePoint[], minH: number, maxH: number): string {
  const line = buildPath(points, minH, maxH)
  if (!line) return ''
  const visible = points.filter((p) => p.minutes >= SHOW_FROM && p.minutes <= SHOW_TO)
  if (!visible.length) return ''
  const firstX = toX(visible[0].minutes)
  const lastX  = toX(visible[visible.length - 1].minutes)
  const baseY  = toY(0, minH, maxH) // sea level baseline
  return `${line} L ${lastX} ${baseY} L ${firstX} ${baseY} Z`
}

function timeLabel(minutes: number): string {
  const h = Math.floor(((minutes % 1440) + 1440) % 1440 / 60)
  const ampm = h < 12 ? 'AM' : 'PM'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}${ampm}`
}

export default function TideChart({ stationId, date, lowTideMinutes, isNegative }: TideChartProps) {
  const [curve, setCurve] = useState<TidePoint[]>([])
  const [hiLo, setHiLo] = useState<HiLo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [animated, setAnimated] = useState(false)
  const pathRef = useRef<SVGPathElement>(null)

  useEffect(() => {
    setLoading(true)
    setError(false)
    setAnimated(false)
    fetch(`/api/tides/day?stationId=${stationId}&date=${date}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) { setError(true); return }
        setCurve(data.curve ?? [])
        setHiLo(data.hiLo ?? [])
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [stationId, date])

  // Draw-on animation once data loads
  useEffect(() => {
    if (!pathRef.current || !curve.length) return
    const length = pathRef.current.getTotalLength()
    pathRef.current.style.strokeDasharray = `${length}`
    pathRef.current.style.strokeDashoffset = `${length}`
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (pathRef.current) {
          pathRef.current.style.transition = 'stroke-dashoffset 1.2s cubic-bezier(0.4, 0, 0.2, 1)'
          pathRef.current.style.strokeDashoffset = '0'
        }
        setTimeout(() => setAnimated(true), 800)
      })
    })
  }, [curve])

  if (error) return (
    <p className="text-xs text-sand-300 text-center py-6">Tide chart unavailable.</p>
  )

  if (loading) return (
    <div className="h-44 rounded-xl bg-white/5 animate-pulse" />
  )

  const allHeights = curve.map((p) => p.height)
  const minH = Math.min(...allHeights, -0.5) - 0.4
  const maxH = Math.max(...allHeights, 3) + 0.4

  const linePath = buildPath(curve, minH, maxH)
  const areaPath = buildAreaPath(curve, minH, maxH)
  const zeroY = toY(0, minH, maxH)

  // Optimal window band: ±90 min around low tide
  const windowStart = lowTideMinutes != null ? lowTideMinutes - 90 : null
  const windowEnd   = lowTideMinutes != null ? lowTideMinutes + 90 : null
  const arriveBy    = lowTideMinutes != null ? lowTideMinutes - 60 : null

  // Hour tick marks: every 3 hours (0, 180, 360, … 1440)
  const hourTicks = [0, 180, 360, 540, 720, 900, 1080, 1260, 1440].filter(
    (m) => m >= SHOW_FROM && m <= SHOW_TO
  )

  // Tide height gridlines
  const heightGrid: number[] = []
  for (let h = Math.ceil(minH); h <= Math.floor(maxH); h++) {
    if (h % 1 === 0) heightGrid.push(h)
  }

  return (
    <div className="space-y-1">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        style={{ height: 'auto' }}
        aria-label="Tide height chart"
      >
        <defs>
          {/* Gradient for area below sea level (negative tide) */}
          <linearGradient id="negGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0d9488" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#0d9488" stopOpacity="0.1" />
          </linearGradient>
          {/* Gradient for area above sea level */}
          <linearGradient id="posGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e4d6b" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#1e4d6b" stopOpacity="0.05" />
          </linearGradient>
          {/* Clip to chart area */}
          <clipPath id="chartClip">
            <rect x={PAD.left} y={PAD.top} width={CHART_W} height={CHART_H} />
          </clipPath>
          {/* Clip above sea level */}
          <clipPath id="posClip">
            <rect x={PAD.left} y={PAD.top} width={CHART_W} height={Math.max(0, zeroY - PAD.top)} />
          </clipPath>
          {/* Clip below sea level */}
          <clipPath id="negClip">
            <rect x={PAD.left} y={zeroY} width={CHART_W} height={Math.max(0, PAD.top + CHART_H - zeroY)} />
          </clipPath>
        </defs>

        {/* Height gridlines */}
        {heightGrid.map((h) => {
          const y = toY(h, minH, maxH)
          if (y < PAD.top || y > PAD.top + CHART_H) return null
          return (
            <g key={h}>
              <line
                x1={PAD.left} y1={y} x2={PAD.left + CHART_W} y2={y}
                stroke={h === 0 ? '#4dd4bf' : '#ffffff'}
                strokeWidth={h === 0 ? 0.8 : 0.4}
                strokeOpacity={h === 0 ? 0.4 : 0.1}
                strokeDasharray={h === 0 ? undefined : '4 4'}
              />
              <text x={PAD.left - 4} y={y + 4} textAnchor="end" fontSize={9} fill="#94a3b8">
                {h > 0 ? `+${h}` : h}
              </text>
            </g>
          )
        })}

        {/* Optimal window highlight */}
        {windowStart != null && windowEnd != null && (
          <rect
            x={Math.max(PAD.left, toX(windowStart))}
            y={PAD.top}
            width={toX(windowEnd) - Math.max(PAD.left, toX(windowStart))}
            height={CHART_H}
            fill="#0d9488"
            fillOpacity={animated ? 0.12 : 0}
            style={{ transition: 'fill-opacity 0.6s ease 0.8s' }}
            clipPath="url(#chartClip)"
          />
        )}

        {/* Arrive-by marker */}
        {arriveBy != null && (
          <>
            <line
              x1={toX(arriveBy)} y1={PAD.top}
              x2={toX(arriveBy)} y2={PAD.top + CHART_H}
              stroke="#2dd4bf"
              strokeWidth={1.5}
              strokeDasharray="4 3"
              opacity={animated ? 0.8 : 0}
              style={{ transition: 'opacity 0.4s ease 1s' }}
              clipPath="url(#chartClip)"
            />
            <text
              x={toX(arriveBy) + 4}
              y={PAD.top + 12}
              fontSize={8.5}
              fill="#2dd4bf"
              opacity={animated ? 1 : 0}
              style={{ transition: 'opacity 0.4s ease 1s' }}
            >
              Arrive by
            </text>
          </>
        )}

        {/* Area fill — positive tides */}
        {areaPath && (
          <path
            d={areaPath}
            fill="url(#posGrad)"
            clipPath="url(#posClip)"
            opacity={animated ? 1 : 0}
            style={{ transition: 'opacity 0.6s ease 0.6s' }}
          />
        )}

        {/* Area fill — negative tides */}
        {areaPath && (
          <path
            d={areaPath}
            fill="url(#negGrad)"
            clipPath="url(#negClip)"
            opacity={animated ? 1 : 0}
            style={{ transition: 'opacity 0.6s ease 0.6s' }}
          />
        )}

        {/* Tide curve line (draw-on animated) */}
        {linePath && (
          <path
            ref={pathRef}
            d={linePath}
            fill="none"
            stroke="#2dd4bf"
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
            clipPath="url(#chartClip)"
          />
        )}

        {/* Hi/Lo markers */}
        {hiLo.filter((p) => p.minutes >= SHOW_FROM && p.minutes <= SHOW_TO).map((p, i) => {
          const x = toX(p.minutes)
          const y = toY(p.height, minH, maxH)
          const isLow = p.type === 'L'
          return (
            <g key={i} opacity={animated ? 1 : 0} style={{ transition: `opacity 0.3s ease ${0.9 + i * 0.05}s` }}>
              <circle cx={x} cy={y} r={3} fill={isLow ? '#0d9488' : '#1e4d6b'} stroke="#2dd4bf" strokeWidth={1} />
              <text
                x={x}
                y={isLow ? y + 13 : y - 6}
                textAnchor="middle"
                fontSize={8.5}
                fill={isLow ? '#2dd4bf' : '#94a3b8'}
                fontWeight={isLow && p.height < 0 ? 'bold' : 'normal'}
              >
                {p.height > 0 ? `+${p.height.toFixed(1)}` : p.height.toFixed(1)} ft
              </text>
            </g>
          )
        })}

        {/* Hour ticks on X axis */}
        {hourTicks.map((m) => (
          <g key={m}>
            <line
              x1={toX(m)} y1={PAD.top + CHART_H}
              x2={toX(m)} y2={PAD.top + CHART_H + 4}
              stroke="#475569" strokeWidth={0.8}
            />
            <text
              x={toX(m)} y={H - 4}
              textAnchor="middle"
              fontSize={9}
              fill="#64748b"
            >
              {timeLabel(m)}
            </text>
          </g>
        ))}

        {/* Current time marker (today only) */}
        {(() => {
          const now = new Date()
          const todayStr = now.toISOString().slice(0, 10)
          if (date !== todayStr) return null
          const nowMinutes = now.getHours() * 60 + now.getMinutes()
          const x = toX(nowMinutes)
          return (
            <g>
              <line x1={x} y1={PAD.top} x2={x} y2={PAD.top + CHART_H} stroke="#f59e0b" strokeWidth={1.5} opacity={0.7} clipPath="url(#chartClip)" />
              <circle cx={x} cy={PAD.top + 6} r={3} fill="#f59e0b" opacity={0.9} />
            </g>
          )
        })()}
      </svg>

      {/* Legend */}
      <div className="flex items-center gap-4 px-1 text-[10px] text-sand-300">
        {isNegative && windowStart != null && (
          <span className="flex items-center gap-1">
            <span className="w-3 h-2 rounded-sm bg-tidal-600/40 inline-block" /> Optimal window
          </span>
        )}
        {arriveBy != null && (
          <span className="flex items-center gap-1">
            <span className="w-3 h-0 border-t border-dashed border-tidal-400 inline-block" /> Arrive by
          </span>
        )}
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" /> Now
        </span>
      </div>
    </div>
  )
}
