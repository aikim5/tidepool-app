import { NextRequest, NextResponse } from 'next/server'
import { getTidePredictions } from '@/lib/noaa/tides'

export interface TidePoint {
  minutes: number // minutes from midnight of the requested date (can be negative or >1440 for context)
  height: number
}

// Cosine interpolation between two hi/lo tide predictions
function interpolate(
  t1: number, h1: number,
  t2: number, h2: number,
  stepMinutes = 8
): TidePoint[] {
  const points: TidePoint[] = []
  const duration = t2 - t1
  const steps = Math.max(1, Math.round(duration / stepMinutes))
  for (let i = 0; i <= steps; i++) {
    const progress = i / steps
    const t = t1 + progress * duration
    const h = (h1 + h2) / 2 + ((h1 - h2) / 2) * Math.cos(Math.PI * progress)
    points.push({ minutes: t, height: Math.round(h * 100) / 100 })
  }
  return points
}

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const stationId = searchParams.get('stationId')
  const date = searchParams.get('date') // YYYY-MM-DD

  if (!stationId || !date) {
    return NextResponse.json({ error: 'stationId and date are required' }, { status: 400 })
  }

  // Fetch 3 days centred on the requested date for context at chart edges
  const target = new Date(date + 'T12:00:00')
  const before = new Date(target); before.setDate(before.getDate() - 1)
  const after  = new Date(target); after.setDate(after.getDate() + 1)

  const fmt = (d: Date) =>
    `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`

  try {
    const predictions = await getTidePredictions(stationId, fmt(before), fmt(after))

    // Parse each hi/lo into minutes-from-midnight-of-target-date
    const midnight = new Date(date + 'T00:00:00').getTime()
    const hiLo = predictions.map((p) => ({
      minutes: (new Date(p.t).getTime() - midnight) / 60000,
      height: parseFloat(p.v),
      type: p.type,
    })).sort((a, b) => a.minutes - b.minutes)

    // Build smooth curve via cosine interpolation between consecutive hi/lo points
    const curvePoints: TidePoint[] = []
    for (let i = 0; i < hiLo.length - 1; i++) {
      const seg = interpolate(hiLo[i].minutes, hiLo[i].height, hiLo[i + 1].minutes, hiLo[i + 1].height)
      // Avoid duplicating the shared boundary point
      if (i > 0) seg.shift()
      curvePoints.push(...seg)
    }

    // Also return the raw hi/lo so the chart can mark them
    return NextResponse.json({ curve: curvePoints, hiLo })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch tide data'
    return NextResponse.json({ error: message }, { status: 502 })
  }
}
