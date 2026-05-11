'use client'

import { useEffect, useRef, useState } from 'react'
import type { DayCalendarEntry } from '@/types'
import MoonDisplay from './MoonDisplay'
import TideChart from './TideChart'

const DAY_LABELS   = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const CARD_W    = 80   // px
const CARD_GAP  = 8    // px
const CARD_SLOT = CARD_W + CARD_GAP

function tideColor(h: number): string {
  if (h < -1.5) return '#0d9488'
  if (h < -1.0) return '#14b8a6'
  if (h < -0.5) return '#2dd4bf'
  if (h <  0  ) return '#5eead4'
  if (h <  1.0) return '#64748b'
  return '#334155'
}

function fmtH(h: number): string {
  return `${h > 0 ? '+' : ''}${h.toFixed(1)} ft`
}

interface DayCardProps {
  entry: DayCalendarEntry
  selected: boolean
  index: number
  onClick: () => void
}

function DayCard({ entry, selected, index, onClick }: DayCardProps) {
  const d = new Date(entry.date + 'T12:00:00')
  const color = tideColor(entry.lowest_tide_height)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), index * 25)
    return () => clearTimeout(t)
  }, [index])

  return (
    <button
      onClick={onClick}
      style={{
        width: CARD_W,
        flexShrink: 0,
        opacity: visible ? (entry.is_negative ? 1 : 0.45) : 0,
        transform: visible
          ? `translateY(0) scale(${selected ? 1.06 : 1})`
          : 'translateY(10px) scale(1)',
        transition: `opacity 0.3s ease ${index * 0.02}s, transform 0.3s ease ${index * 0.02}s, background 0.2s, box-shadow 0.2s`,
        background: selected ? 'rgba(255,255,255,0.11)' : 'transparent',
        boxShadow: selected ? '0 0 0 1px rgba(255,255,255,0.2)' : 'none',
        borderRadius: 14,
        padding: '12px 4px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 5,
        cursor: 'pointer',
        border: 'none',
        outline: 'none',
      }}
    >
      <span style={{ fontSize: 10, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
        {DAY_LABELS[d.getDay()]}
      </span>
      <span style={{ fontSize: selected ? 20 : 16, fontWeight: 600, color: '#f5f0e8', lineHeight: 1, transition: 'font-size 0.2s ease' }}>
        {d.getDate()}
      </span>
      <span style={{ fontSize: 10, color: '#94a3b8' }}>
        {MONTH_LABELS[d.getMonth()]}
      </span>
      <div style={{ width: 36, height: 3, borderRadius: 2, backgroundColor: color, opacity: entry.is_negative ? 1 : 0.3, marginTop: 2 }} />
      <span style={{ fontSize: 11, fontFamily: 'monospace', color, lineHeight: 1 }}>
        {fmtH(entry.lowest_tide_height)}
      </span>
      <span style={{ fontSize: 10, color: '#64748b' }}>{entry.low_tide_time}</span>
      {entry.is_exceptional && (
        <span style={{ fontSize: 9, color: '#2dd4bf', fontWeight: 700 }} className="animate-pulse">✦</span>
      )}
    </button>
  )
}

interface TideCalendarProps {
  stationId: string
}

export default function TideCalendar({ stationId }: TideCalendarProps) {
  const [calendar, setCalendar] = useState<DayCalendarEntry[]>([])
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState(false)
  const [detailVisible, setDetailVisible] = useState(false)

  const containerRef   = useRef<HTMLDivElement>(null)
  const wheelAccRef    = useRef(0)
  const calLenRef      = useRef(0)
  const selIdxRef      = useRef(0)
  const touchStartXRef = useRef(0)
  const touchStartYRef = useRef(0)

  // Keep refs in sync
  useEffect(() => { calLenRef.current  = calendar.length }, [calendar.length])
  useEffect(() => { selIdxRef.current  = selectedIndex  }, [selectedIndex])

  // Fetch data
  useEffect(() => {
    setLoading(true); setError(false)
    fetch(`/api/tides?stationId=${stationId}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) { setError(true); return }
        const cal: DayCalendarEntry[] = data.calendar ?? []
        setCalendar(cal)
        const firstNeg = cal.findIndex((d) => d.is_negative)
        setSelectedIndex(firstNeg >= 0 ? firstNeg : 0)
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false))
  }, [stationId])

  // Wheel / trackpad — attached imperatively so we can use passive:false
  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const onWheel = (e: WheelEvent) => {
      e.preventDefault()

      // Prefer horizontal axis (trackpad swipe); fall back to vertical
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
      wheelAccRef.current += delta

      if (wheelAccRef.current >= 25) {
        wheelAccRef.current = 0
        setSelectedIndex((i) => Math.min(calLenRef.current - 1, i + 1))
      } else if (wheelAccRef.current <= -25) {
        wheelAccRef.current = 0
        setSelectedIndex((i) => Math.max(0, i - 1))
      }
    }

    const onTouchStart = (e: TouchEvent) => {
      touchStartXRef.current = e.touches[0].clientX
      touchStartYRef.current = e.touches[0].clientY
    }

    const onTouchMove = (e: TouchEvent) => {
      const dx = e.touches[0].clientX - touchStartXRef.current
      const dy = e.touches[0].clientY - touchStartYRef.current
      if (Math.abs(dx) > Math.abs(dy)) e.preventDefault()
    }

    const onTouchEnd = (e: TouchEvent) => {
      const dx = e.changedTouches[0].clientX - touchStartXRef.current
      const dy = e.changedTouches[0].clientY - touchStartYRef.current
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 30) {
        if (dx < 0) setSelectedIndex((i) => Math.min(calLenRef.current - 1, i + 1))
        else        setSelectedIndex((i) => Math.max(0, i - 1))
      }
    }

    el.addEventListener('wheel',      onWheel,      { passive: false })
    el.addEventListener('touchstart', onTouchStart, { passive: true  })
    el.addEventListener('touchmove',  onTouchMove,  { passive: false })
    el.addEventListener('touchend',   onTouchEnd,   { passive: true  })
    return () => {
      el.removeEventListener('wheel',      onWheel)
      el.removeEventListener('touchstart', onTouchStart)
      el.removeEventListener('touchmove',  onTouchMove)
      el.removeEventListener('touchend',   onTouchEnd)
    }
  }, []) // empty deps — uses refs for mutable state

  // Arrow key navigation
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); setSelectedIndex((i) => Math.min(calLenRef.current - 1, i + 1)) }
    if (e.key === 'ArrowLeft')  { e.preventDefault(); setSelectedIndex((i) => Math.max(0, i - 1)) }
  }

  // Fade detail panel on selection change
  const prevIndexRef = useRef(-1)
  useEffect(() => {
    if (prevIndexRef.current === selectedIndex) return
    prevIndexRef.current = selectedIndex
    setDetailVisible(false)
    const t = setTimeout(() => setDetailVisible(true), 100)
    return () => clearTimeout(t)
  }, [selectedIndex])

  useEffect(() => {
    if (calendar.length) setTimeout(() => setDetailVisible(true), 350)
  }, [calendar])

  const selected = calendar[selectedIndex]

  // CSS-only centering: pad the strip so the first card sits at 50%,
  // then translateX by -selectedIndex * CARD_SLOT to bring the selected card to center.
  // No JS measurement needed — the padding is expressed in % relative to the container.
  const halfPad = `calc(50% - ${CARD_W / 2}px)`

  if (error) return (
    <div className="rounded-xl bg-white/5 border border-white/10 p-6 text-center">
      <p className="text-sand-300 text-sm">Tide calendar unavailable.</p>
    </div>
  )

  if (loading) return (
    <div className="space-y-5 animate-pulse">
      <div className="flex justify-center"><div className="w-28 h-28 rounded-full bg-white/10" /></div>
      <div className="h-32 rounded-xl bg-white/10" />
    </div>
  )

  return (
    <div className="space-y-6">

      {/* Moon */}
      {selected && (
        <div className="flex flex-col items-center">
          <MoonDisplay
            phase={selected.moon_phase.phase_fraction}
            illumination={selected.moon_phase.illumination}
            phaseName={selected.moon_phase.name}
            size={110}
          />
          {(selected.moon_phase.name === 'Full Moon' || selected.moon_phase.name === 'New Moon') && (
            <p className="mt-3 text-xs text-center text-tidal-400 max-w-xs">
              Spring tide — {selected.moon_phase.name.toLowerCase()} produces stronger tides.
            </p>
          )}
          {(selected.moon_phase.name === 'First Quarter' || selected.moon_phase.name === 'Last Quarter') && (
            <p className="mt-3 text-xs text-center text-sand-300 max-w-xs">
              Neap tide — quarter moon produces a smaller tidal range.
            </p>
          )}
        </div>
      )}

      {/* Carousel */}
      <div
        ref={containerRef}
        tabIndex={0}
        onKeyDown={onKeyDown}
        className="relative overflow-hidden py-2 focus:outline-none"
      >
        {/* Fade edges */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-20 z-10"
          style={{ background: 'linear-gradient(to right, #0f2744 0%, transparent 100%)' }} />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-20 z-10"
          style={{ background: 'linear-gradient(to left, #0f2744 0%, transparent 100%)' }} />

        {/* Strip — paddingInline keeps first card centred; translate shifts to selected */}
        <div
          style={{
            display: 'flex',
            gap: CARD_GAP,
            paddingLeft: halfPad,
            paddingRight: halfPad,
            transform: `translateX(-${selectedIndex * CARD_SLOT}px)`,
            transition: 'transform 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
            willChange: 'transform',
          }}
        >
          {calendar.map((entry, i) => (
            <DayCard
              key={entry.date}
              entry={entry}
              selected={i === selectedIndex}
              index={i}
              onClick={() => setSelectedIndex(i)}
            />
          ))}
        </div>
      </div>

      {/* Tide chart — immediately below carousel */}
      <div style={{
        opacity: detailVisible ? 1 : 0,
        transform: detailVisible ? 'translateY(0)' : 'translateY(6px)',
        transition: 'opacity 0.25s ease, transform 0.25s ease',
      }}>
        {selected && (
          <TideChart
            stationId={stationId}
            date={selected.date}
            lowTideMinutes={selected.is_negative
              ? (() => { const [h, m] = selected.low_tide_time.split(':').map(Number); return h * 60 + m })()
              : undefined}
            isNegative={selected.is_negative}
          />
        )}
      </div>

      {/* Detail panel */}
      <div style={{
        opacity: detailVisible ? 1 : 0,
        transform: detailVisible ? 'translateY(0)' : 'translateY(6px)',
        transition: 'opacity 0.25s ease, transform 0.25s ease',
      }}>
        {selected?.is_negative ? (
          <div className="rounded-xl bg-tidal-600/10 border border-tidal-600/30 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs text-tidal-400 font-medium uppercase tracking-wide">
                {new Date(selected.date + 'T12:00:00').toLocaleDateString([], {
                  weekday: 'long', month: 'long', day: 'numeric',
                })}
              </p>
              {selected.is_exceptional && (
                <span className="text-xs bg-tidal-500/20 text-tidal-400 px-2 py-0.5 rounded-full animate-pulse">
                  Exceptional ✦
                </span>
              )}
            </div>
            <p className="text-lg font-semibold text-sand-100">
              Low {selected.low_tide_time} &mdash; {fmtH(selected.lowest_tide_height)}
            </p>
            <div className="text-xs text-sand-300 space-y-0.5 pt-1 border-t border-white/10">
              {(() => {
                const [h, m] = selected.low_tide_time.split(':').map(Number)
                const fmtTime = (hh: number, mm: number) => {
                  const total = ((hh * 60 + mm) % 1440 + 1440) % 1440
                  const fh = Math.floor(total / 60), fm = total % 60
                  return `${fh % 12 === 0 ? 12 : fh % 12}:${String(fm).padStart(2, '0')} ${fh < 12 ? 'AM' : 'PM'}`
                }
                return (
                  <>
                    <p>Arrive by <span className="text-sand-100 font-medium">{fmtTime(h - 1, m)}</span></p>
                    <p>Best window <span className="text-sand-100 font-medium">{fmtTime(h - 1, m - 30)} – {fmtTime(h + 1, m + 30)}</span></p>
                  </>
                )
              })()}
            </div>
          </div>
        ) : selected ? (
          <p className="text-xs text-sand-300 text-center">
            No negative tides — lowest low is {fmtH(selected.lowest_tide_height)}. Select a teal day for tidepooling.
          </p>
        ) : null}
      </div>
    </div>
  )
}
