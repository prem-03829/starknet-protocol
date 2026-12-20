import React, { useRef } from 'react'
import { Crosshair, Globe, Loader2 } from 'lucide-react'
import { PixelArcReactor } from './PixelArt'

export interface MapBounds {
  north: number
  south: number
  east: number
  west: number
}

export interface MapViewport {
  center: { lat: number; lng: number }
  zoom: number
  bounds: MapBounds
}

export interface RadarMarker {
  id: string
  type: 'safe_zone' | 'shelter' | 'threat' | 'avengers' | 'sos'
  lat: number
  lng: number
}

interface TacticalRadarProps {
  viewport: MapViewport
  markers: RadarMarker[]
  doom?: boolean
  locating?: boolean
  onNavigate: (lat: number, lng: number, animate: boolean) => void
  onZoomDelta: (delta: number) => void
  onGlobalView: () => void
  onMyLocation: () => void
}

const RADAR_HALF = 36
/** Radar displays a wider tactical area centered on the main map viewport (scales live with zoom). */
const OVERVIEW_SCALE = 2.8

const MARKER_COLORS: Record<RadarMarker['type'], string> = {
  safe_zone: '#4caf6a',
  shelter: '#3f8fc4',
  threat: '#d33a3a',
  avengers: '#7fc4ee',
  sos: '#f08a1c',
}

export const TacticalRadar: React.FC<TacticalRadarProps> = ({
  viewport,
  markers,
  doom = false,
  locating = false,
  onNavigate,
  onZoomDelta,
  onGlobalView,
  onMyLocation,
}) => {
  const svgRef = useRef<SVGSVGElement>(null)
  const draggingRef = useRef(false)
  const lineColor = doom ? '#5fe09b' : '#7fc4ee'

  // Compute the radar's OWN live geographic span from the main map's current bounds
  const mainLngSpan = Math.max(0.005, Math.min(360, Math.abs(viewport.bounds.east - viewport.bounds.west)))
  const mainLatSpan = Math.max(0.005, Math.min(170, Math.abs(viewport.bounds.north - viewport.bounds.south)))

  const radarLngSpan = Math.min(360, mainLngSpan * OVERVIEW_SCALE)
  const radarLatSpan = Math.min(170, mainLatSpan * OVERVIEW_SCALE)

  const halfLng = radarLngSpan / 2
  const halfLat = radarLatSpan / 2

  const projectX = (lng: number) => ((lng - viewport.center.lng) / halfLng) * RADAR_HALF
  const projectY = (lat: number) => (-(lat - viewport.center.lat) / halfLat) * RADAR_HALF

  const unproject = (x: number, y: number) => ({
    lng: Math.max(-180, Math.min(180, viewport.center.lng + (x / RADAR_HALF) * halfLng)),
    lat: Math.max(-85, Math.min(85, viewport.center.lat - (y / RADAR_HALF) * halfLat)),
  })

  // Live viewport rectangle projected inside the radar's current geographic bounds
  const vx1 = projectX(viewport.bounds.west)
  const vx2 = projectX(viewport.bounds.east)
  const vy1 = projectY(viewport.bounds.north)
  const vy2 = projectY(viewport.bounds.south)

  const rectX = Math.min(vx1, vx2)
  const rectY = Math.min(vy1, vy2)
  const rectW = Math.max(3, Math.min(RADAR_HALF * 2, Math.abs(vx2 - vx1)))
  const rectH = Math.max(3, Math.min(RADAR_HALF * 2, Math.abs(vy2 - vy1)))

  // Only render markers that fall inside the radar's current geographic window
  const visibleMarkers = markers.filter((m) => {
    const dx = Math.abs(m.lng - viewport.center.lng)
    const dy = Math.abs(m.lat - viewport.center.lat)
    return dx <= halfLng * 1.1 && dy <= halfLat * 1.1
  })

  const navigateFromPointer = (clientX: number, clientY: number, animate: boolean) => {
    const svg = svgRef.current
    if (!svg) return
    const rect = svg.getBoundingClientRect()
    const normX = ((clientX - rect.left) / rect.width) * 80 - 40
    const normY = ((clientY - rect.top) / rect.height) * 80 - 40
    const { lat, lng } = unproject(normX, normY)
    onNavigate(lat, lng, animate)
  }

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    draggingRef.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    navigateFromPointer(e.clientX, e.clientY, false)
  }

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingRef.current) return
    navigateFromPointer(e.clientX, e.clientY, false)
  }

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingRef.current) return
    draggingRef.current = false
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
  }

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    onZoomDelta(e.deltaY < 0 ? 1 : -1)
  }

  return (
    <div className="relative select-none" aria-label="Tactical Radar Controls">
      {/* Main circular radar minimap */}
      <div
        onWheel={handleWheel}
        title="Tactical Radar — Click/drag to pan, scroll to zoom"
        aria-label="Live Zoom-Synchronized Tactical Radar"
        className="group relative w-[72px] h-[72px] min-[380px]:w-20 min-[380px]:h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 shrink-0 rounded-full bg-[#0b1230] border-4 border-[#3f8fc4] shadow-[0_0_0_3px_#17234a,4px_4px_0_#060a1c] overflow-hidden touch-none"
      >
      <svg
        ref={svgRef}
        viewBox="-40 -40 80 80"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="w-full h-full cursor-crosshair block"
      >
        <defs>
          <clipPath id="radar-circle-clip">
            <circle cx="0" cy="0" r="35.5" />
          </clipPath>
        </defs>

        {/* Radar grid rings & crosshairs */}
        <circle cx="0" cy="0" r="35.5" fill="#070c22" stroke={lineColor} strokeOpacity="0.45" strokeWidth="1" />
        <circle cx="0" cy="0" r="23" fill="none" stroke={lineColor} strokeOpacity="0.24" strokeWidth="1" />
        <circle cx="0" cy="0" r="11" fill="none" stroke={lineColor} strokeOpacity="0.2" strokeWidth="1" />
        <line x1="-38" y1="0" x2="38" y2="0" stroke={lineColor} strokeOpacity="0.25" strokeWidth="0.9" />
        <line x1="0" y1="-38" x2="0" y2="38" stroke={lineColor} strokeOpacity="0.25" strokeWidth="0.9" />

        {/* Clipped dynamic geographic content */}
        <g clipPath="url(#radar-circle-clip)">
          {/* Markers projected in the radar's live zoomed bounds */}
          {visibleMarkers.map((m) => (
            <rect
              key={m.id}
              x={projectX(m.lng) - 1.6}
              y={projectY(m.lat) - 1.6}
              width="3.2"
              height="3.2"
              fill={MARKER_COLORS[m.type]}
            />
          ))}

          {/* Live main-map viewport rectangle */}
          <rect
            x={rectX}
            y={rectY}
            width={rectW}
            height={rectH}
            fill="rgba(255, 227, 176, 0.14)"
            stroke="#ffe3b0"
            strokeWidth="1.4"
          />
        </g>

        {/* Current map center indicator */}
        <rect x="-1.6" y="-1.6" width="3.2" height="3.2" fill="#f08a1c" stroke="#ffffff" strokeWidth="0.5" />
      </svg>

      {/* Subtle center Arc Reactor emblem */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-20">
        <PixelArcReactor size={14} doom={doom} />
      </div>

      {/* Live zoom level badge */}
      <span className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 px-1 bg-[#0b1230]/90 font-pixel text-[6px] text-[#ffe3b0] tracking-tighter">
        Z{Math.round(viewport.zoom)}
      </span>
      </div>

      {/* Attached Top-Right Outer Edge: Global View Button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          onGlobalView()
        }}
        title="Global View"
        aria-label="Global View"
        className="absolute -top-1.5 -right-1.5 sm:-top-2 sm:-right-2 z-10 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#ffe3b0] text-[#17234a] border-3 border-[#17234a] shadow-[inset_1px_1px_0_#ffffff,2px_2px_0_#060a1c] flex items-center justify-center hover:bg-white active:translate-y-[1px] cursor-pointer touch-manipulation transition-colors"
      >
        <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
      </button>

      {/* Attached Bottom-Right Outer Edge: My Location Button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          onMyLocation()
        }}
        disabled={locating}
        aria-busy={locating}
        title={locating ? 'Locating...' : 'My Location'}
        aria-label={locating ? 'Locating current position' : 'My Location'}
        className={`absolute -bottom-1.5 -right-1.5 sm:-bottom-2 sm:-right-2 z-10 w-7 h-7 sm:w-8 sm:h-8 rounded-full border-3 border-[#17234a] shadow-[inset_1px_1px_0_#ffb75e,2px_2px_0_#060a1c] flex items-center justify-center active:translate-y-[1px] cursor-pointer touch-manipulation transition-colors ${
          locating
            ? 'bg-[#4caf6a] text-white cursor-wait'
            : 'bg-[#f08a1c] text-white hover:bg-[#ff9c33]'
        }`}
      >
        {locating ? (
          <Loader2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin" />
        ) : (
          <Crosshair className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        )}
      </button>
    </div>
  )
}
