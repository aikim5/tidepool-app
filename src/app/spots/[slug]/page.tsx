import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import { SAMPLE_SPOTS } from '@/data/sample-spots'
import { SAMPLE_SPECIES } from '@/data/sample-species'
import TideCalendar from '@/components/tides/TideCalendar'
import SpeciesStrip from '@/components/species/SpeciesStrip'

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

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const spot = SAMPLE_SPOTS.find((s) => s.slug === slug)
  if (!spot) return {}
  return {
    title: `${spot.name} Tidepools — TidePool`,
    description: `Tide schedule, species guide, and visitor info for ${spot.name}. Find the next negative tide window and plan your visit.`,
    openGraph: {
      title: `${spot.name} Tidepools`,
      description: `Negative tide windows, moon phases, and visitor info for ${spot.name}.`,
      ...(spot.hero_image_url ? { images: [{ url: spot.hero_image_url, width: 800, height: 450 }] } : {}),
    },
  }
}

export default async function SpotPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const spot = SAMPLE_SPOTS.find((s) => s.slug === slug)
  if (!spot) notFound()

  const diff = DIFFICULTY_LABELS[spot.difficulty]
  const spotSpecies = SAMPLE_SPECIES.filter((s) => s.found_at_spots.includes(spot.slug))

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TouristAttraction',
    name: spot.name,
    description: `Tidepool spot in ${spot.region.replace('-', ' ')}. ${spot.access_notes}`,
    geo: {
      '@type': 'GeoCoordinates',
      latitude: spot.lat,
      longitude: spot.lng,
    },
    ...(spot.hero_image_url ? { image: spot.hero_image_url } : {}),
  }

  return (
    <main className="min-h-full bg-ocean-950 text-sand-100">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Header */}
      <header className="sticky top-0 z-20 flex items-center gap-3 px-5 py-3 bg-ocean-900/95 backdrop-blur border-b border-white/10">
        <Link href="/" className="text-sand-300 hover:text-sand-100 transition-colors text-sm">
          ← Map
        </Link>
        <span className="text-white/20">/</span>
        <span className="text-sm text-sand-200 truncate">{spot.name}</span>
      </header>

      {/* Hero image */}
      {spot.hero_image_url && (
        <div className="relative h-52 sm:h-64 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={spot.hero_image_url}
            alt={spot.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-ocean-950" />
        </div>
      )}

      <div className="max-w-2xl mx-auto px-5 py-8 space-y-10">

        {/* Spot title + badges */}
        <div className="space-y-3">
          <p className="text-sm text-sand-300 capitalize">{spot.region.replace('-', ' ')}</p>
          <h1 className="text-2xl font-semibold leading-tight">{spot.name}</h1>
          <div className="flex flex-wrap gap-2">
            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${diff.bg} ${diff.color}`}>
              {diff.icon} {diff.label}
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-white/10 text-sand-200">
              {EXPOSURE_LABELS[spot.wave_exposure]}
            </span>
            {spot.mpa && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-tidal-600/20 text-tidal-400">
                🏛 Protected Area
              </span>
            )}
          </div>
        </div>

        {/* 30-Day Tide Calendar */}
        <section className="space-y-4">
          <div>
            <h2 className="text-base font-semibold text-sand-100">30-Day Tide Calendar</h2>
            <p className="text-xs text-sand-300 mt-0.5">
              NOAA station {spot.noaa_station_id} · {spot.noaa_station_distance_miles} mi away
            </p>
          </div>
          <div className="rounded-2xl bg-ocean-900/60 border border-white/10 p-5">
            <TideCalendar stationId={spot.noaa_station_id} />
          </div>
        </section>

        {/* Commonly seen species */}
        {spotSpecies.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-sand-100">Commonly Seen Here</h2>
              <Link href="/species" className="text-xs text-tidal-400 hover:text-tidal-300 transition-colors">
                Full guide →
              </Link>
            </div>
            <SpeciesStrip species={spotSpecies} />
          </section>
        )}

        {/* Access info */}
        <section className="space-y-4">
          <h2 className="text-base font-semibold text-sand-100">Access & Logistics</h2>
          <div className="rounded-2xl bg-ocean-900/60 border border-white/10 divide-y divide-white/10">
            {spot.access_notes && (
              <div className="px-5 py-4">
                <p className="text-xs text-sand-300 uppercase tracking-wide mb-1">Getting There</p>
                <p className="text-sm">{spot.access_notes}</p>
              </div>
            )}
            {spot.parking && (
              <div className="px-5 py-4">
                <p className="text-xs text-sand-300 uppercase tracking-wide mb-1">Parking</p>
                <p className="text-sm">{spot.parking}</p>
              </div>
            )}
            {spot.trail_length_miles != null && (
              <div className="px-5 py-4">
                <p className="text-xs text-sand-300 uppercase tracking-wide mb-1">Walk to Shore</p>
                <p className="text-sm">{spot.trail_length_miles} mi</p>
              </div>
            )}
            {spot.entry_fee && (
              <div className="px-5 py-4">
                <p className="text-xs text-sand-300 uppercase tracking-wide mb-1">Entry Fee</p>
                <p className="text-sm">{spot.entry_fee}</p>
              </div>
            )}
            {spot.best_season && (
              <div className="px-5 py-4">
                <p className="text-xs text-sand-300 uppercase tracking-wide mb-1">Best Season</p>
                <p className="text-sm">{spot.best_season}</p>
              </div>
            )}
          </div>
        </section>

        {/* Safety */}
        {spot.safety_notes && (
          <section className="space-y-3">
            <h2 className="text-base font-semibold text-sand-100">Safety</h2>
            <div className="rounded-2xl bg-yellow-500/8 border border-yellow-500/20 px-5 py-4">
              <p className="text-sm text-sand-200">{spot.safety_notes}</p>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 px-5 py-4 space-y-2">
              <p className="text-xs text-sand-300 uppercase tracking-wide font-medium">Universal Tips</p>
              <ul className="text-sm text-sand-200 space-y-1.5 list-disc list-inside">
                <li>Arrive 1 hour before low tide, leave before the tide rises</li>
                <li>Never turn your back on the ocean</li>
                <li>Wear closed-toe shoes with grip</li>
                <li>Supervise children at all times</li>
                <li>Check surf reports before visiting exposed coastlines</li>
              </ul>
            </div>
          </section>
        )}

        {/* MPA rules */}
        {spot.mpa && spot.mpa_rules && (
          <section className="space-y-3">
            <h2 className="text-base font-semibold text-sand-100">Protected Area Rules</h2>
            <div className="rounded-2xl bg-tidal-600/10 border border-tidal-600/20 px-5 py-4">
              <p className="text-sm text-sand-200">{spot.mpa_rules}</p>
              {spot.mpa_url && (
                <a
                  href={spot.mpa_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block mt-3 text-xs text-tidal-400 hover:text-tidal-300 underline"
                >
                  Official MPA page →
                </a>
              )}
            </div>
          </section>
        )}

        {/* Coordinates */}
        <section className="pb-8">
          <p className="text-xs text-sand-300">
            {spot.lat.toFixed(4)}°N, {Math.abs(spot.lng).toFixed(4)}°W
            <a
              href={`https://maps.apple.com/?q=${spot.lat},${spot.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-3 text-tidal-400 hover:text-tidal-300"
            >
              Open in Maps →
            </a>
          </p>
        </section>
      </div>
    </main>
  )
}
