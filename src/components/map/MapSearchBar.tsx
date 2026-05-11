'use client'

import { useEffect, useRef, useState } from 'react'

interface GeoFeature {
  id: string
  place_name: string
  center: [number, number] // [lng, lat]
}

interface MapSearchBarProps {
  onSelect: (lng: number, lat: number) => void
}

export default function MapSearchBar({ onSelect }: MapSearchBarProps) {
  const [query, setQuery]       = useState('')
  const [results, setResults]   = useState<GeoFeature[]>([])
  const [open, setOpen]         = useState(false)
  const debounceRef             = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const containerRef            = useRef<HTMLDivElement>(null)
  const token                   = process.env.NEXT_PUBLIC_MAPBOX_TOKEN!

  useEffect(() => {
    if (query.length < 2) { setResults([]); setOpen(false); return }
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(async () => {
      try {
        const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${token}&types=place,locality,neighborhood,address,poi&country=us&limit=5`
        const res  = await fetch(url)
        const data = await res.json()
        setResults(data.features ?? [])
        setOpen(true)
      } catch {
        setResults([])
      }
    }, 280)
    return () => clearTimeout(debounceRef.current)
  }, [query, token])

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleSelect = (f: GeoFeature) => {
    setQuery(f.place_name.split(',')[0])
    setOpen(false)
    onSelect(f.center[0], f.center[1])
  }

  return (
    <div ref={containerRef} className="relative w-64 sm:w-80">
      <div className="relative">
        <svg
          className="absolute left-3 top-1/2 -translate-y-1/2 text-sand-400 pointer-events-none"
          width={14} height={14} viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"
        >
          <circle cx={11} cy={11} r={8} />
          <path d="M21 21l-4.35-4.35" />
        </svg>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setOpen(true)}
          placeholder="Search city or beach…"
          className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-ocean-900/90 backdrop-blur border border-white/15 text-sand-100 placeholder-sand-400 text-sm focus:outline-none focus:border-tidal-500/60 transition-colors"
        />
      </div>

      {open && results.length > 0 && (
        <ul className="absolute top-full mt-1.5 left-0 right-0 bg-ocean-900 border border-white/10 rounded-xl overflow-hidden shadow-2xl z-50">
          {results.map((f) => (
            <li key={f.id}>
              <button
                className="w-full text-left px-4 py-2.5 text-sm text-sand-200 hover:bg-white/8 transition-colors border-b border-white/5 last:border-0"
                onMouseDown={(e) => { e.preventDefault(); handleSelect(f) }}
              >
                <span className="font-medium">{f.place_name.split(',')[0]}</span>
                {f.place_name.includes(',') && (
                  <span className="text-sand-400 ml-1">
                    {f.place_name.slice(f.place_name.indexOf(','))}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
