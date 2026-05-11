import Link from 'next/link'
import type { Species } from '@/types'

const ZONE_LABELS = {
  high: { label: 'High Zone', color: 'text-amber-400', bg: 'bg-amber-400/10' },
  mid:  { label: 'Mid Zone',  color: 'text-tidal-400', bg: 'bg-tidal-400/10' },
  low:  { label: 'Low Zone',  color: 'text-blue-400',  bg: 'bg-blue-400/10'  },
}

interface SpeciesCardProps {
  species: Species
}

export default function SpeciesCard({ species }: SpeciesCardProps) {
  const zone = ZONE_LABELS[species.zone]

  return (
    <Link
      href={`/species/${species.slug}`}
      className="group block rounded-2xl overflow-hidden bg-ocean-900/60 border border-white/8 hover:border-white/20 transition-all duration-200 hover:-translate-y-0.5"
    >
      {/* Photo */}
      <div className="relative h-44 overflow-hidden bg-ocean-900">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={species.photo_url}
          alt={species.common_name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ocean-900/80 to-transparent" />
        <span className={`absolute top-3 left-3 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${zone.bg} ${zone.color}`}>
          {zone.label}
        </span>
      </div>

      {/* Info */}
      <div className="p-4 space-y-0.5">
        <p className="text-sm font-semibold text-sand-100 leading-tight">{species.common_name}</p>
        <p className="text-xs italic text-sand-400">{species.scientific_name}</p>
      </div>
    </Link>
  )
}
