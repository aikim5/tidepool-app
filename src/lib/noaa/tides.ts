import type { TidePrediction, NegativeTideWindow, DayCalendarEntry } from '@/types'
import { getMoonPhase } from '@/lib/moon/phases'

const NOAA_BASE = 'https://api.tidesandcurrents.noaa.gov/api/prod/datagetter'

export async function getTidePredictions(
  stationId: string,
  beginDate: string, // YYYYMMDD
  endDate: string    // YYYYMMDD
): Promise<TidePrediction[]> {
  const params = new URLSearchParams({
    begin_date: beginDate,
    end_date: endDate,
    station: stationId,
    product: 'predictions',
    datum: 'MLLW',
    time_zone: 'lst_ldt',
    interval: 'hilo',
    units: 'english',
    application: 'tidepool_app',
    format: 'json',
  })

  const res = await fetch(`${NOAA_BASE}?${params}`, {
    next: { revalidate: 86400 }, // cache 24 hours — NOAA predictions are deterministic
  })

  if (!res.ok) throw new Error(`NOAA API error: ${res.status}`)

  const data = await res.json()

  if (data.error) throw new Error(`NOAA error: ${data.error.message}`)

  return data.predictions as TidePrediction[]
}

export function buildDailyCalendar(predictions: TidePrediction[]): DayCalendarEntry[] {
  // Group all low tides by date, pick the lowest per day
  const byDate = new Map<string, TidePrediction>()
  for (const p of predictions) {
    if (p.type !== 'L') continue
    const date = p.t.slice(0, 10)
    const existing = byDate.get(date)
    if (!existing || parseFloat(p.v) < parseFloat(existing.v)) {
      byDate.set(date, p)
    }
  }

  return Array.from(byDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, p]) => {
      const height = parseFloat(p.v)
      return {
        date,
        lowest_tide_height: height,
        low_tide_time: p.t.slice(11, 16), // "HH:MM"
        is_negative: height < 0,
        is_exceptional: height < -1.5,
        moon_phase: getMoonPhase(new Date(date)),
      }
    })
}

export function filterNegativeTides(predictions: TidePrediction[]): NegativeTideWindow[] {
  return predictions
    .filter((p) => p.type === 'L' && parseFloat(p.v) < 0)
    .map((p) => {
      const lowTideTime = new Date(p.t)
      const height = parseFloat(p.v)
      const arriveBy = new Date(lowTideTime.getTime() - 60 * 60 * 1000)
      const windowStart = new Date(lowTideTime.getTime() - 90 * 60 * 1000)
      const windowEnd = new Date(lowTideTime.getTime() + 90 * 60 * 1000)
      const date = p.t.slice(0, 10)

      return {
        date,
        low_tide_time: p.t,
        low_tide_height: height,
        arrive_by: arriveBy.toISOString(),
        window_start: windowStart.toISOString(),
        window_end: windowEnd.toISOString(),
        moon_phase: getMoonPhase(new Date(date)),
        is_exceptional: height < -1.5,
      }
    })
}
