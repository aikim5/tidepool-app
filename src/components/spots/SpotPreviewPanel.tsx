'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import type { Spot } from '@/types'
import type { NegativeTideWindow } from '@/types'

const DIFFICULTY_LABELS = {
  easy: { label: 'Easy', color: 'text-green-400', bg: 'bg-green-400/10', icon: '●' },
  moderate: { label: 'Moderate', color: 'text-yellow-400', bg: 'bg-yellow-400/10', icon: '▲' },
  challenging: { label: 'Challenging', color: 'text-red-400', bg: 'bg-red-400/10', icon: '◆' },
}

const EXPOSURE_LABELS = {
  calm: 'Calm waters',
  moderate: 'Moderate waves',
  exposed: 'Exposed coastline',
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })
}

interface TideCardProps {
  stationId: string
}

function TideCard({ stationId }: TideCardProps) {
  const [next, setNext] = useState<NegativeTideWindow | null | undefined>(undefined)
  const [error, setError] = useState(false)

  useEffect(() => {
    setNext(undefined)
    setError(false)

    fetch(`/api/tides?stationId=${stationId}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) { setError(true); return }
        setNext(data.next ?? null)
      })
      .catch(() => setError(true))
  }, [stationId])

  if (error) {
    return (
      <div className="rounded-xl bg-tidal-600/10 border border-tidal-600/30 p-4">
        <p className="text-xs text-tidal-400 font-medium uppercase tracking-wide mb-1">Next Negative Tide</p>
        <p className="text-sm text-sand-300">Tide data unavailable — check NOAA directly.</p>
      </div>
    )
  }

  if (next === undefined) {
    return (
      <div className="rounded-xl bg-tidal-600/10 border border-tidal-600/30 p-4 animate-pulse">
        <p className="text-xs text-tidal-400 font-medium uppercase tracking-wide mb-1">Next Negative Tide</p>
        <div className="h-4 w-32 bg-white/10 rounded mt-1" />
        <div className="h-3 w-48 bg-white/10 rounded mt-2" />
      </div>
    )
  }

  if (next === null) {
    return (
      <div className="rounded-xl bg-tidal-600/10 border border-tidal-600/30 p-4">
        <p className="text-xs text-tidal-400 font-medium uppercase tracking-wide mb-1">Next Negative Tide</p>
        <p className="text-sm text-sand-300">No negative tides in the next 30 days.</p>
      </div>
    )
  }

  return (
    <div className="rounded-xl bg-tidal-600/10 border border-tidal-600/30 p-4 space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-xs text-tidal-400 font-medium uppercase tracking-wide">Next Negative Tide</p>
        {next.is_exceptional && (
          <span className="text-xs bg-tidal-500/20 text-tidal-400 px-2 py-0.5 rounded-full font-medium">
            Exceptional ✦
          </span>
        )}
      </div>
      <div>
        <p className="text-base font-semibold text-sand-100">{formatDate(next.low_tide_time)}</p>
        <p className="text-sm text-sand-200">
          Low tide {formatTime(next.low_tide_time)} &mdash; {next.low_tide_height.toFixed(1)} ft
        </p>
      </div>
      <div className="pt-1 border-t border-white/10 text-xs text-sand-300 space-y-0.5">
        <p>Arrive by <span className="text-sand-100 font-medium">{formatTime(next.arrive_by)}</span></p>
        <p>
          Best window{' '}
          <span className="text-sand-100 font-medium">
            {formatTime(next.window_start)} – {formatTime(next.window_end)}
          </span>
        </p>
        <p className="pt-0.5">{next.moon_phase.name} · {next.moon_phase.illumination}% illuminated</p>
      </div>
    </div>
  )
}

interface SpotPreviewPanelProps {
  spot: Spot
  distanceMi: string | null
  onClose: () => void
}

export default function SpotPreviewPanel({ spot, distanceMi, onClose }: SpotPreviewPanelProps) {
  const diff = DIFFICULTY_LABELS[spot.difficulty]

  return (
    <div className="flex flex-col h-full bg-ocean-900 text-sand-100">
      {/* Hero image */}
      {spot.hero_image_url && (
        <div className="relative h-36 shrink-0 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={spot.hero_image_url}
            alt={spot.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/20 to-ocean-900/70" />
          <button
            onClick={onClose}
            aria-label="Close"
            className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full bg-black/40 hover:bg-black/60 transition-colors text-white text-sm"
          >
            ✕
          </button>
        </div>
      )}

      {/* Header */}
      <div className={`flex items-start justify-between gap-3 p-5 border-b border-white/10 ${spot.hero_image_url ? '' : ''}`}>
        <div className="flex-1 min-w-0">
          <h2 className="text-lg font-semibold leading-tight truncate">{spot.name}</h2>
          <p className="text-sm text-sand-300 capitalize mt-0.5">
            {spot.region.replace('-', ' ')}
            {distanceMi && <span className="text-sand-400"> · {distanceMi} mi away</span>}
          </p>
        </div>
        {!spot.hero_image_url && (
          <button
            onClick={onClose}
            aria-label="Close"
            className="shrink-0 w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors text-sand-300"
          >
            ✕
          </button>
        )}
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {/* Badges */}
        <div className="flex flex-wrap gap-2">
          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${diff.bg} ${diff.color}`}>
            <span>{diff.icon}</span> {diff.label}
          </span>
          {spot.mpa && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-tidal-600/20 text-tidal-400">
              🏛 Protected Area
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-white/10 text-sand-200">
            {EXPOSURE_LABELS[spot.wave_exposure]}
          </span>
        </div>

        {/* Live tide data */}
        <TideCard stationId={spot.noaa_station_id} />

        {/* Access info */}
        <div className="space-y-3">
          {spot.parking && (
            <div>
              <p className="text-xs text-sand-300 uppercase tracking-wide mb-1">Parking</p>
              <p className="text-sm">{spot.parking}</p>
            </div>
          )}
          {spot.trail_length_miles != null && (
            <div>
              <p className="text-xs text-sand-300 uppercase tracking-wide mb-1">Walk to Shore</p>
              <p className="text-sm">{spot.trail_length_miles} mi</p>
            </div>
          )}
          {spot.entry_fee && (
            <div>
              <p className="text-xs text-sand-300 uppercase tracking-wide mb-1">Entry Fee</p>
              <p className="text-sm">{spot.entry_fee}</p>
            </div>
          )}
          {spot.best_season && (
            <div>
              <p className="text-xs text-sand-300 uppercase tracking-wide mb-1">Best Season</p>
              <p className="text-sm">{spot.best_season}</p>
            </div>
          )}
        </div>

        {/* Safety */}
        {spot.safety_notes && (
          <div className="rounded-xl bg-yellow-500/10 border border-yellow-500/20 p-4">
            <p className="text-xs text-yellow-400 font-medium uppercase tracking-wide mb-1">Safety</p>
            <p className="text-sm text-sand-200">{spot.safety_notes}</p>
          </div>
        )}

        {/* MPA rules */}
        {spot.mpa && spot.mpa_rules && (
          <div className="rounded-xl bg-tidal-600/10 border border-tidal-600/20 p-4">
            <p className="text-xs text-tidal-400 font-medium uppercase tracking-wide mb-1">Protected Area Rules</p>
            <p className="text-sm text-sand-200">{spot.mpa_rules}</p>
          </div>
        )}
      </div>

      {/* Footer CTA */}
      <div className="p-5 border-t border-white/10">
        <Link
          href={`/spots/${spot.slug}`}
          className="block w-full text-center rounded-xl bg-tidal-600 hover:bg-tidal-500 text-white font-medium py-3 transition-colors"
        >
          View Full Spot →
        </Link>
      </div>
    </div>
  )
}
