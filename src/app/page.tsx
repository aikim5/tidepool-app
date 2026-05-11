import MapView from '@/components/map/MapView'
import { SAMPLE_SPOTS } from '@/data/sample-spots'

export default function HomePage() {
  return (
    <main className="flex-1 flex flex-col">
      {/* Header */}
      <header className="shrink-0 flex items-center justify-between px-5 py-3 bg-ocean-900/95 backdrop-blur border-b border-white/10 z-20">
        <div className="flex items-center gap-2">
          <span className="text-tidal-400 text-xl">🌊</span>
          <span className="font-semibold text-sand-100 tracking-tight">TidePool</span>
        </div>
        <nav className="hidden sm:flex items-center gap-6 text-sm text-sand-300">
          <a href="/spots" className="hover:text-sand-100 transition-colors">Spots</a>
          <a href="/species" className="hover:text-sand-100 transition-colors">Field Guide</a>
          <a href="/log" className="hover:text-sand-100 transition-colors">My Log</a>
        </nav>
        <a
          href="/login"
          className="text-sm px-4 py-1.5 rounded-full border border-tidal-600 text-tidal-400 hover:bg-tidal-600 hover:text-white transition-colors"
        >
          Sign in
        </a>
      </header>

      {/* Full-screen map */}
      <div className="flex-1 relative">
        <MapView spots={SAMPLE_SPOTS} />
      </div>
    </main>
  )
}
