import { NextRequest, NextResponse } from 'next/server'
import { getTidePredictions, filterNegativeTides, buildDailyCalendar } from '@/lib/noaa/tides'

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const stationId = searchParams.get('stationId')

  if (!stationId) {
    return NextResponse.json({ error: 'stationId is required' }, { status: 400 })
  }

  const today = new Date()
  const end = new Date(today)
  end.setDate(end.getDate() + 30)

  const fmt = (d: Date) =>
    `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`

  try {
    const predictions = await getTidePredictions(stationId, fmt(today), fmt(end))
    const windows = filterNegativeTides(predictions)
    const calendar = buildDailyCalendar(predictions)

    const now = new Date()
    const upcoming = windows.filter((w) => new Date(w.window_end) > now)

    return NextResponse.json({ next: upcoming[0] ?? null, upcoming, calendar })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch tide data'
    return NextResponse.json({ error: message }, { status: 502 })
  }
}
