'use client'

import type { Spot } from '@/types'

const DIFFICULTY_COLORS = {
  easy: '#22c55e',
  moderate: '#eab308',
  challenging: '#ef4444',
}

interface SpotMarkerProps {
  spot: Spot
  selected: boolean
  onClick: () => void
}

export default function SpotMarker({ spot, selected, onClick }: SpotMarkerProps) {
  const color = DIFFICULTY_COLORS[spot.difficulty]

  const isExposed = spot.wave_exposure === 'exposed'

  return (
    <button
      onClick={(e) => { e.stopPropagation(); onClick() }}
      aria-label={spot.name}
      style={{ color }}
      className="group relative flex flex-col items-center cursor-pointer focus:outline-none"
    >
      {/* Caution badge for high wave exposure */}
      {isExposed && (
        <div className="absolute -top-2 -right-2 w-3.5 h-3.5 rounded-full bg-amber-400 flex items-center justify-center z-10 shadow-sm">
          <span style={{ fontSize: 8, fontWeight: 700, color: '#000', lineHeight: 1 }}>!</span>
        </div>
      )}
      {/* Pin */}
      <div
        className="w-4 h-4 rounded-full border-2 border-white shadow-lg transition-transform duration-150 group-hover:scale-125"
        style={{
          backgroundColor: selected ? '#ffffff' : color,
          borderColor: selected ? color : '#ffffff',
          transform: selected ? 'scale(1.4)' : undefined,
          boxShadow: selected ? `0 0 0 3px ${color}44` : undefined,
        }}
      />
      {/* Tooltip on hover */}
      <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-ocean-900 px-2 py-1 text-xs text-sand-100 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
        {spot.name}
        {isExposed && <span className="ml-1 text-amber-400">⚠</span>}
      </div>
    </button>
  )
}
