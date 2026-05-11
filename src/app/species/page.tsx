'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { SAMPLE_SPECIES } from '@/data/sample-species'
import SpeciesCard from '@/components/species/SpeciesCard'
import type { TideZone, Region } from '@/types'

const ZONES: { value: TideZone | 'all'; label: string }[] = [
  { value: 'all', label: 'All Zones' },
  { value: 'high', label: 'High Zone' },
  { value: 'mid',  label: 'Mid Zone'  },
  { value: 'low',  label: 'Low Zone'  },
]

const REGIONS: { value: Region | 'all'; label: string }[] = [
  { value: 'all',               label: 'All Regions'     },
  { value: 'california',        label: 'California'      },
  { value: 'pacific-northwest', label: 'Pacific Northwest' },
  { value: 'new-england',       label: 'New England'     },
]

export default function SpeciesPage() {
  const [zone,   setZone]   = useState<TideZone | 'all'>('all')
  const [region, setRegion] = useState<Region | 'all'>('all')
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    return SAMPLE_SPECIES.filter((s) => {
      if (zone   !== 'all' && s.zone !== zone)               return false
      if (region !== 'all' && !s.regions.includes(region as Region)) return false
      if (search) {
        const q = search.toLowerCase()
        if (!s.common_name.toLowerCase().includes(q) && !s.scientific_name.toLowerCase().includes(q)) return false
      }
      return true
    })
  }, [zone, region, search])

  return (
    <main className="min-h-full bg-ocean-950 text-sand-100">
      {/* Header */}
      <header className="sticky top-0 z-20 flex items-center justify-between px-5 py-3 bg-ocean-900/95 backdrop-blur border-b border-white/10">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-sand-300 hover:text-sand-100 transition-colors text-sm">← Map</Link>
          <span className="text-white/20">/</span>
          <span className="text-sm text-sand-200">Field Guide</span>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-5 py-8 space-y-8">
        {/* Title */}
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold">Intertidal Field Guide</h1>
          <p className="text-sm text-sand-300">{SAMPLE_SPECIES.length} species across high, mid, and low tide zones</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-sand-400 pointer-events-none" width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
              <circle cx={11} cy={11} r={8} /><path d="M21 21l-4.35-4.35" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search species…"
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-white/5 border border-white/10 text-sand-100 placeholder-sand-400 text-sm focus:outline-none focus:border-tidal-500/60 transition-colors"
            />
          </div>

          {/* Zone filter */}
          <div className="flex gap-1.5">
            {ZONES.map((z) => (
              <button
                key={z.value}
                onClick={() => setZone(z.value)}
                className={`px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                  zone === z.value
                    ? 'bg-tidal-600 text-white'
                    : 'bg-white/5 text-sand-300 hover:bg-white/10'
                }`}
              >
                {z.label}
              </button>
            ))}
          </div>
        </div>

        {/* Region filter */}
        <div className="flex gap-1.5 flex-wrap">
          {REGIONS.map((r) => (
            <button
              key={r.value}
              onClick={() => setRegion(r.value)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                region === r.value
                  ? 'bg-ocean-700 text-sand-100 border border-white/20'
                  : 'bg-white/5 text-sand-400 hover:bg-white/10 border border-transparent'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        {/* Grid */}
        {filtered.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {filtered.map((s) => (
              <SpeciesCard key={s.id} species={s} />
            ))}
          </div>
        ) : (
          <div className="py-16 text-center text-sand-400 text-sm">
            No species match your filters.
          </div>
        )}
      </div>
    </main>
  )
}
