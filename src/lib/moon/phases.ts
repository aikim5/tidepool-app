import SunCalc from 'suncalc'
import type { MoonPhase } from '@/types'

const PHASE_NAMES = [
  'New Moon',
  'Waxing Crescent',
  'First Quarter',
  'Waxing Gibbous',
  'Full Moon',
  'Waning Gibbous',
  'Last Quarter',
  'Waning Crescent',
]

export function getMoonPhase(date: Date): MoonPhase {
  const illumination = SunCalc.getMoonIllumination(date)
  const phaseIndex = Math.round(illumination.phase * 8) % 8

  return {
    name: PHASE_NAMES[phaseIndex],
    illumination: Math.round(illumination.fraction * 100),
    phase_angle: illumination.angle,
    phase_fraction: illumination.phase,
    date: date.toISOString().slice(0, 10),
  }
}
