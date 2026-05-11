'use client'

import { useCallback, useRef, useState } from 'react'
import Map, { Marker, NavigationControl } from 'react-map-gl/mapbox'
import type { MapRef } from 'react-map-gl/mapbox'
import type { Spot } from '@/types'
import SpotMarker from './SpotMarker'
import SpotPreviewPanel from '@/components/spots/SpotPreviewPanel'
import MapSearchBar from './MapSearchBar'

const MAPBOX_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN!

const INITIAL_VIEW = {
  longitude: -120.5,
  latitude: 37.5,
  zoom: 5.5,
}

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

interface MapViewProps {
  spots: Spot[]
}

export default function MapView({ spots }: MapViewProps) {
  const [selectedSpot, setSelectedSpot]   = useState<Spot | null>(null)
  const [userLocation, setUserLocation]   = useState<{ lat: number; lng: number } | null>(null)
  const [locating, setLocating]           = useState(false)
  const [locError, setLocError]           = useState(false)
  const mapRef = useRef<MapRef>(null)

  // Sort spots by distance when we have a user location
  const sortedSpots = userLocation
    ? [...spots].sort((a, b) =>
        haversineKm(userLocation.lat, userLocation.lng, a.lat, a.lng) -
        haversineKm(userLocation.lat, userLocation.lng, b.lat, b.lng)
      )
    : spots

  const closestSpot = sortedSpots[0] ?? null

  const handleMarkerClick = useCallback((spot: Spot) => {
    setSelectedSpot((prev) => (prev?.id === spot.id ? null : spot))
  }, [])

  const handleClose = useCallback(() => setSelectedSpot(null), [])

  const handleSearchSelect = useCallback((lng: number, lat: number) => {
    mapRef.current?.flyTo({ center: [lng, lat], zoom: 9, duration: 1400 })
    setSelectedSpot(null)
  }, [])

  const handleLocate = useCallback(() => {
    if (!navigator.geolocation) { setLocError(true); return }
    setLocating(true)
    setLocError(false)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords
        setUserLocation({ lat, lng })
        setLocating(false)
        mapRef.current?.flyTo({ center: [lng, lat], zoom: 9, duration: 1200 })
      },
      () => { setLocating(false); setLocError(true) },
      { timeout: 8000, maximumAge: 60000 },
    )
  }, [])

  const distanceMi = (spot: Spot) =>
    userLocation
      ? (haversineKm(userLocation.lat, userLocation.lng, spot.lat, spot.lng) * 0.621).toFixed(0)
      : null

  return (
    <div className="relative w-full h-full">
      <Map
        ref={mapRef}
        mapboxAccessToken={MAPBOX_TOKEN}
        initialViewState={INITIAL_VIEW}
        style={{ width: '100%', height: '100%' }}
        mapStyle="mapbox://styles/mapbox/outdoors-v12"
        onClick={(e) => {
          if ((e.originalEvent.target as HTMLElement).tagName === 'CANVAS') {
            setSelectedSpot(null)
          }
        }}
      >
        <NavigationControl position="bottom-right" />

        {spots.map((spot) => (
          <Marker
            key={spot.id}
            longitude={spot.lng}
            latitude={spot.lat}
            anchor="center"
          >
            <SpotMarker
              spot={spot}
              selected={selectedSpot?.id === spot.id}
              onClick={() => handleMarkerClick(spot)}
            />
          </Marker>
        ))}
      </Map>

      {/* Search bar — top left overlay */}
      <div className="absolute top-4 left-4 z-20">
        <MapSearchBar onSelect={handleSearchSelect} />
      </div>

      {/* Nearest spot strip — always visible bottom-left */}
      {!selectedSpot && (
        <div className="absolute bottom-24 left-4 z-10 max-w-xs">
          {userLocation && closestSpot ? (
            <button
              onClick={() => setSelectedSpot(closestSpot)}
              className="flex items-center gap-3 px-4 py-3 rounded-xl bg-ocean-900/90 backdrop-blur border border-white/10 shadow-xl text-left hover:border-tidal-600/50 transition-colors"
            >
              <div className="shrink-0 w-10 h-10 rounded-full bg-tidal-600/20 flex flex-col items-center justify-center text-tidal-400 font-bold leading-none">
                <span className="text-sm">{distanceMi(closestSpot)}</span>
                <span className="text-[9px]">mi</span>
              </div>
              <div>
                <p className="text-xs text-tidal-400 font-medium uppercase tracking-wide">Nearest Spot</p>
                <p className="text-sm font-medium text-sand-100 leading-tight">{closestSpot.name}</p>
              </div>
              <svg className="shrink-0 ml-1 text-sand-400" width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          ) : (
            <button
              onClick={handleLocate}
              disabled={locating}
              className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-ocean-900/85 backdrop-blur border border-white/10 shadow-xl text-sm transition-colors hover:border-tidal-600/50 disabled:opacity-60"
            >
              <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className={`shrink-0 text-tidal-400 ${locating ? 'animate-spin' : ''}`}>
                <circle cx={12} cy={12} r={3} />
                <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
              </svg>
              <span className={locError ? 'text-red-400' : 'text-sand-300'}>
                {locating ? 'Locating…' : locError ? 'Location unavailable' : 'Find spots near me'}
              </span>
            </button>
          )}
        </div>
      )}

      {/* Spot preview panel — right sidebar on desktop, bottom sheet on mobile */}
      {selectedSpot && (
        <>
          <div className="hidden md:flex absolute top-0 right-0 h-full w-96 shadow-2xl flex-col z-10">
            <SpotPreviewPanel
              spot={selectedSpot}
              distanceMi={distanceMi(selectedSpot)}
              onClose={handleClose}
            />
          </div>
          <div className="md:hidden absolute bottom-0 left-0 right-0 h-[60vh] rounded-t-2xl shadow-2xl overflow-hidden z-10">
            <SpotPreviewPanel
              spot={selectedSpot}
              distanceMi={distanceMi(selectedSpot)}
              onClose={handleClose}
            />
          </div>
        </>
      )}
    </div>
  )
}
