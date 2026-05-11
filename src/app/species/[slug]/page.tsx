import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import { SAMPLE_SPECIES } from '@/data/sample-species'
import { SAMPLE_SPOTS } from '@/data/sample-spots'

const ZONE_LABELS = {
  high: { label: 'High Tide Zone', color: 'text-amber-400', bg: 'bg-amber-400/10' },
  mid:  { label: 'Mid Tide Zone',  color: 'text-tidal-400', bg: 'bg-tidal-400/10' },
  low:  { label: 'Low Tide Zone',  color: 'text-blue-400',  bg: 'bg-blue-400/10'  },
}

const DIFFICULTY_LABELS = {
  easy: { label: 'Easy', color: 'text-green-400' },
  moderate: { label: 'Moderate', color: 'text-yellow-400' },
  challenging: { label: 'Challenging', color: 'text-red-400' },
}

export async function generateStaticParams() {
  return SAMPLE_SPECIES.map((s) => ({ slug: s.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const species = SAMPLE_SPECIES.find((s) => s.slug === slug)
  if (!species) return {}
  return {
    title: `${species.common_name} — TidePool Field Guide`,
    description: `${species.scientific_name} · ${ZONE_LABELS[species.zone].label}. ${species.description.slice(0, 150)}…`,
    openGraph: {
      title: `${species.common_name} (${species.scientific_name})`,
      description: species.habitat,
      images: [{ url: species.photo_url, width: 400, height: 300 }],
    },
  }
}

export default async function SpeciesPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const species = SAMPLE_SPECIES.find((s) => s.slug === slug)
  if (!species) notFound()

  const zone = ZONE_LABELS[species.zone]
  const foundAtSpots = SAMPLE_SPOTS.filter((sp) => species.found_at_spots.includes(sp.slug))

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Thing',
    name: species.common_name,
    alternateName: species.scientific_name,
    description: species.description,
    image: species.photo_url,
  }

  return (
    <main className="min-h-full bg-ocean-950 text-sand-100">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Header */}
      <header className="sticky top-0 z-20 flex items-center gap-3 px-5 py-3 bg-ocean-900/95 backdrop-blur border-b border-white/10">
        <Link href="/species" className="text-sand-300 hover:text-sand-100 transition-colors text-sm">← Field Guide</Link>
        <span className="text-white/20">/</span>
        <span className="text-sm text-sand-200 truncate">{species.common_name}</span>
      </header>

      {/* Hero photo */}
      <div className="relative h-64 sm:h-80 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={species.photo_url} alt={species.common_name} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-ocean-950" />
      </div>

      <div className="max-w-2xl mx-auto px-5 py-8 space-y-8">

        {/* Title block */}
        <div className="space-y-3">
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${zone.bg} ${zone.color}`}>
            {zone.label}
          </span>
          <h1 className="text-2xl font-semibold leading-tight">{species.common_name}</h1>
          <p className="text-base italic text-sand-400">{species.scientific_name}</p>
        </div>

        {/* Description */}
        <div className="rounded-2xl bg-ocean-900/60 border border-white/10 px-5 py-4">
          <p className="text-sm text-sand-200 leading-relaxed">{species.description}</p>
        </div>

        {/* Habitat */}
        <div className="space-y-2">
          <h2 className="text-base font-semibold">Habitat</h2>
          <p className="text-sm text-sand-300">{species.habitat}</p>
        </div>

        {/* Regions */}
        <div className="space-y-2">
          <h2 className="text-base font-semibold">Range</h2>
          <div className="flex flex-wrap gap-2">
            {species.regions.map((r) => (
              <span key={r} className="px-3 py-1 rounded-full text-xs bg-white/8 text-sand-300 capitalize">
                {r.replace('-', ' ')}
              </span>
            ))}
          </div>
        </div>

        {/* Found at spots */}
        {foundAtSpots.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-base font-semibold">Where to Find It</h2>
            <div className="divide-y divide-white/10 rounded-2xl border border-white/10 overflow-hidden">
              {foundAtSpots.map((spot) => {
                const diff = DIFFICULTY_LABELS[spot.difficulty]
                return (
                  <Link
                    key={spot.slug}
                    href={`/spots/${spot.slug}`}
                    className="flex items-center justify-between px-5 py-3.5 bg-ocean-900/60 hover:bg-white/5 transition-colors"
                  >
                    <div>
                      <p className="text-sm font-medium text-sand-100">{spot.name}</p>
                      <p className="text-xs text-sand-400 capitalize mt-0.5">{spot.region.replace('-', ' ')}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-xs font-medium ${diff.color}`}>{diff.label}</span>
                      <svg className="text-sand-400" width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                        <path d="M9 18l6-6-6-6" />
                      </svg>
                    </div>
                  </Link>
                )
              })}
            </div>
          </section>
        )}

        {/* iNaturalist link */}
        {species.inat_taxon_id && (
          <div className="pb-8">
            <a
              href={`https://www.inaturalist.org/taxa/${species.inat_taxon_id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-tidal-400 hover:text-tidal-300 transition-colors"
            >
              View on iNaturalist →
            </a>
          </div>
        )}
      </div>
    </main>
  )
}
