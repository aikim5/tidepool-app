import Link from 'next/link'
import type { Species } from '@/types'

const ZONE_LABELS = {
  high: { label: 'High',  color: 'text-amber-400', bg: 'bg-amber-400/10' },
  mid:  { label: 'Mid',   color: 'text-tidal-400', bg: 'bg-tidal-400/10' },
  low:  { label: 'Low',   color: 'text-blue-400',  bg: 'bg-blue-400/10'  },
}

interface SpeciesStripProps {
  species: Species[]
}

export default function SpeciesStrip({ species }: SpeciesStripProps) {
  if (!species.length) return null

  return (
    <div className="flex gap-3 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-hide">
      {species.map((s) => {
        const zone = ZONE_LABELS[s.zone]
        return (
          <Link
            key={s.id}
            href={`/species/${s.slug}`}
            className="group shrink-0 w-32 rounded-xl overflow-hidden bg-ocean-900/60 border border-white/8 hover:border-white/20 transition-all"
          >
            <div className="relative h-24 overflow-hidden bg-ocean-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={s.photo_url}
                alt={s.common_name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ocean-900/70 to-transparent" />
              <span className={`absolute top-1.5 left-1.5 text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-full ${zone.bg} ${zone.color}`}>
                {zone.label}
              </span>
            </div>
            <div className="p-2">
              <p className="text-xs font-medium text-sand-100 leading-tight line-clamp-2">{s.common_name}</p>
            </div>
          </Link>
        )
      })}
    </div>
  )
}
