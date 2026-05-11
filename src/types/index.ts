export type Difficulty = 'easy' | 'moderate' | 'challenging'
export type TideZone = 'high' | 'mid' | 'low'
export type WaveExposure = 'calm' | 'moderate' | 'exposed'
export type Region = 'california' | 'pacific-northwest' | 'new-england'

export interface Spot {
  id: string
  slug: string
  name: string
  region: Region
  lat: number
  lng: number
  difficulty: Difficulty
  wave_exposure: WaveExposure
  noaa_station_id: string
  noaa_station_distance_miles: number
  access_notes: string
  parking: string
  trail_length_miles: number | null
  entry_fee: string | null
  mpa: boolean
  mpa_url: string | null
  mpa_rules: string | null
  safety_notes: string
  best_season: string
  hero_image_url: string | null
  created_at: string
  updated_at: string
}

// Spot with commonly seen species joined in (used on detail pages)
export interface SpotWithSpecies extends Spot {
  species: Species[]
}

export interface Species {
  id: string
  slug: string
  common_name: string
  scientific_name: string
  description: string
  photo_url: string
  zone: TideZone
  regions: Region[]
  habitat: string
  found_at_spots: string[] // spot slugs
  inat_taxon_id: number | null
  created_at: string
  updated_at: string
}

// Species with spots joined in (used on species detail pages)
export interface SpeciesWithSpots extends Species {
  spots: Spot[]
}

export interface TidePrediction {
  t: string   // ISO timestamp
  v: string   // tide height in feet
  type: 'H' | 'L'
}

export interface NegativeTideWindow {
  date: string
  low_tide_time: string
  low_tide_height: number
  arrive_by: string
  window_start: string
  window_end: string
  moon_phase: MoonPhase
  is_exceptional: boolean // below -1.5 ft
}

export interface MoonPhase {
  name: string
  illumination: number
  phase_angle: number
  phase_fraction: number // 0–1, used for SVG rendering
  date: string
}

export interface DayCalendarEntry {
  date: string           // YYYY-MM-DD
  lowest_tide_height: number
  low_tide_time: string  // local time string
  is_negative: boolean
  is_exceptional: boolean
  moon_phase: MoonPhase
}

export interface Sighting {
  id: string
  user_id: string
  spot_id: string
  species_id: string
  visited_at: string
  photo_url: string | null
  notes: string | null
  ai_identified: boolean
  ai_confidence: number | null
  created_at: string
}

export interface SavedSpot {
  id: string
  user_id: string
  spot_id: string
  notify_negative_tides: boolean
  notification_lead_days: 1 | 3
  created_at: string
}
