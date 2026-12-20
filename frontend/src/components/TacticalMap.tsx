import React, { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import markersJson from '../data/markers.json'
import {
  AvengerUnit,
  EvacRoute,
  MapLayerKey,
  RoadHazard,
  SafeZone,
  ShelterSite,
  ThreatNode,
} from '../data/intel'
import { RescueTeam, SosRequest } from '../data/rescue'
import { PixelMarkerType, createPixelMarkerIcon } from './PixelMarker'
import { MarkerRecord } from './MarkerPopup'
import { MapBounds, MapViewport } from './TacticalRadar'
import { TacticalGridOverlay } from './TacticalGridOverlay'
import { EvaluatedRoute, getDynamicRoadStatus, RoutePoint } from '../services/routing'
import { CatalogLocation } from '../data/panvel'
import { PopulationLocalityStats } from '../data/population'

export interface StaticMarkerItem {
  id: string
  type: PixelMarkerType
  lat: number
  lng: number
  title: string
  description: string
  status: string
  capacity?: string
  threatLevel?: string
  region?: string
}

const STATIC_MARKERS = markersJson as StaticMarkerItem[]

export interface UserLocationState {
  lat: number
  lng: number
  accuracy: number
}

interface TacticalMapProps {
  onMapReady: () => void
  onMapInitError: (error: Error) => void
  threats: ThreatNode[]
  shelters: ShelterSite[]
  safeZones: SafeZone[]
  roads: RoadHazard[]
  avengers: AvengerUnit[]
  sosReports: SosRequest[]
  rescueTeams: RescueTeam[]
  populationLocalities: PopulationLocalityStats[]
  selectedPopulationId: string | null
  onSelectPopulationLocality: (localityId: string) => void
  activeRoutes: EvacRoute[]
  calculatedRoutes: EvaluatedRoute[]
  selectedRouteId: string | null
  routeOrigin: RoutePoint | null
  routeDestination: RoutePoint | null
  fitRouteNonce: number
  onSelectRoute: (id: string) => void
  layers: Record<MapLayerKey, boolean>
  phaseIndex: number
  doomIntensity: number
  viewportTarget: { center: [number, number]; zoom?: number; animate?: boolean; nonce: number } | null
  globalViewNonce: number
  userLocation: UserLocationState | null
  zoomCommand: { delta: number; nonce: number } | null
  sosDropMode: boolean
  originPickMode: boolean
  destPickMode: boolean
  panvelLocations: CatalogLocation[]
  onMapClickForSos: (lat: number, lng: number) => void
  onMapClickForOrigin: (lat: number, lng: number) => void
  onMapClickForDest: (lat: number, lng: number) => void
  onSelectMarker: (marker: MarkerRecord) => void
  onViewportChange: (viewport: MapViewport) => void
  selectedId: string | null
}

const OSM_TILES = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
const OSM_ATTRIBUTION = '&copy; OpenStreetMap contributors'

export const TacticalMap: React.FC<TacticalMapProps> = ({
  onMapReady,
  onMapInitError,
  threats,
  shelters,
  safeZones,
  roads,
  avengers,
  sosReports,
  rescueTeams,
  populationLocalities,
  selectedPopulationId,
  onSelectPopulationLocality,
  activeRoutes,
  calculatedRoutes,
  selectedRouteId,
  routeOrigin,
  routeDestination,
  fitRouteNonce,
  onSelectRoute,
  layers,
  phaseIndex,
  doomIntensity,
  viewportTarget,
  globalViewNonce,
  userLocation,
  zoomCommand,
  sosDropMode,
  originPickMode,
  destPickMode,
  panvelLocations,
  onMapClickForSos,
  onMapClickForOrigin,
  onMapClickForDest,
  onSelectMarker,
  onViewportChange,
  selectedId,
}) => {
  const [worldSpanKey, setWorldSpanKey] = React.useState('0:0')
  const [currentBounds, setCurrentBounds] = React.useState<MapBounds>({
    north: 68,
    south: -16,
    east: 95,
    west: -75,
  })
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const layerGroupsRef = useRef<Record<string, L.LayerGroup>>({})
  const userLocLayerRef = useRef<L.LayerGroup | null>(null)
  const sosDropRef = useRef(sosDropMode)
  const originPickRef = useRef(originPickMode)
  const destPickRef = useRef(destPickMode)
  const onMapClickRef = useRef(onMapClickForSos)
  const onOriginPickRef = useRef(onMapClickForOrigin)
  const onDestPickRef = useRef(onMapClickForDest)
  const onViewportRef = useRef(onViewportChange)

  sosDropRef.current = sosDropMode
  originPickRef.current = originPickMode
  destPickRef.current = destPickMode
  onMapClickRef.current = onMapClickForSos
  onOriginPickRef.current = onMapClickForOrigin
  onDestPickRef.current = onMapClickForDest
  onViewportRef.current = onViewportChange

  // Initialize Leaflet map once
  useEffect(() => {
    if (mapRef.current) return

    const container = containerRef.current
    if (!container) {
      onMapInitError(new Error('Tactical map container was not mounted.'))
      return
    }

    let map: L.Map | null = null
    let resizeObserver: ResizeObserver | null = null
    let emitViewport: (() => void) | null = null

    try {
      map = L.map(container, {
        center: [34, 10],
        zoom: 3,
        minZoom: 2,
        maxZoom: 18,
        zoomControl: false,
        attributionControl: true,
      })

      L.tileLayer(OSM_TILES, {
        attribution: OSM_ATTRIBUTION,
        maxZoom: 19,
        className: 'aegis-retro-tiles',
      }).addTo(map)

      mapRef.current = map
      ;['zones', 'roads', 'routes', 'markers'].forEach((name) => {
        layerGroupsRef.current[name] = L.layerGroup().addTo(map!)
      })
      userLocLayerRef.current = L.layerGroup().addTo(map)

      map.on('click', (e: L.LeafletMouseEvent) => {
        const wrapped = map!.wrapLatLng(e.latlng)
        if (originPickRef.current) {
          onOriginPickRef.current(wrapped.lat, wrapped.lng)
          return
        }
        if (destPickRef.current) {
          onDestPickRef.current(wrapped.lat, wrapped.lng)
          return
        }
        if (sosDropRef.current) {
          onMapClickRef.current(wrapped.lat, wrapped.lng)
        }
      })

      emitViewport = () => {
        const currentMap = mapRef.current
        if (!currentMap) return
        const c = currentMap.wrapLatLng(currentMap.getCenter())
        const b = currentMap.getBounds()
        const rawWest = b.getWest()
        const rawEast = b.getEast()
        const lngSpan = rawEast - rawWest
        const minWrap = Math.floor((rawWest + 180) / 360)
        const maxWrap = Math.floor((rawEast + 180) / 360)
        const nextKey = `${minWrap}:${maxWrap}`
        setWorldSpanKey((prev) => (prev === nextKey ? prev : nextKey))

        const nextBounds: MapBounds = {
          north: b.getNorth(),
          south: b.getSouth(),
          east: c.lng + lngSpan / 2,
          west: c.lng - lngSpan / 2,
        }
        setCurrentBounds(nextBounds)

        onViewportRef.current({
          center: { lat: c.lat, lng: c.lng },
          zoom: currentMap.getZoom(),
          bounds: nextBounds,
        })
      }

      map.on('move', emitViewport)
      map.on('zoom', emitViewport)
      map.on('moveend', emitViewport)
      emitViewport()

      resizeObserver = new ResizeObserver(() => {
        map?.invalidateSize()
        emitViewport?.()
      })
      resizeObserver.observe(container)
      onMapReady()
    } catch (error) {
      resizeObserver?.disconnect()
      userLocLayerRef.current?.clearLayers()
      userLocLayerRef.current = null
      Object.values(layerGroupsRef.current).forEach((group) => group.clearLayers())
      layerGroupsRef.current = {}
      map?.remove()
      mapRef.current = null
      onMapInitError(
        error instanceof Error ? error : new Error('Leaflet map initialization failed.'),
      )
      return
    }

    return () => {
      if (emitViewport && map) {
        map.off('move', emitViewport)
        map.off('zoom', emitViewport)
        map.off('moveend', emitViewport)
      }
      resizeObserver?.disconnect()
      userLocLayerRef.current?.clearLayers()
      userLocLayerRef.current = null
      Object.values(layerGroupsRef.current).forEach((group) => group.clearLayers())
      layerGroupsRef.current = {}
      map?.remove()
      mapRef.current = null
    }
  }, [onMapInitError, onMapReady])

  // Smooth fly-to or instant pan viewport target (radar click/drag & presets)
  useEffect(() => {
    const map = mapRef.current
    if (!viewportTarget || !map) return
    const targetZoom = viewportTarget.zoom ?? map.getZoom()
    if (viewportTarget.animate === false) {
      map.setView(viewportTarget.center, targetZoom, { animate: false })
    } else {
      map.flyTo(viewportTarget.center, targetZoom, {
        duration: 0.75,
        easeLinearity: 0.25,
      })
    }
  }, [viewportTarget])

  // Floating map zoom buttons
  useEffect(() => {
    if (!zoomCommand || !mapRef.current) return
    if (zoomCommand.delta > 0) mapRef.current.zoomIn()
    else mapRef.current.zoomOut()
  }, [zoomCommand])

  // Global View button -> fit entire world cleanly with all continents visible
  useEffect(() => {
    if (!globalViewNonce || !mapRef.current) return
    mapRef.current.fitBounds(
      [
        [-58, -170],
        [74, 170],
      ],
      { padding: [16, 16], animate: true, maxZoom: 4 },
    )
  }, [globalViewNonce])

  // Compute visible 360° world-wrap offsets so markers appear on every repeated map copy
  const getWrapOffsets = (key: string): number[] => {
    const [minStr, maxStr] = key.split(':')
    const min = Math.max(-5, Number(minStr) - 1)
    const max = Math.min(5, Number(maxStr) + 1)
    const offsets: number[] = []
    for (let w = min; w <= max; w++) offsets.push(w * 360)
    return offsets.length ? offsets : [0]
  }

  // Single reusable user-location marker + accuracy circle across visible world copies
  useEffect(() => {
    const group = userLocLayerRef.current
    if (!group) return
    group.clearLayers()
    if (!userLocation) return

    const offsets = getWrapOffsets(worldSpanKey)
    const userIcon = L.divIcon({
      className: 'aegis-div-icon',
      iconSize: [28, 28],
      iconAnchor: [14, 14],
      html: `
        <svg width="28" height="28" viewBox="0 0 14 14" shape-rendering="crispEdges" class="pixelated">
          <rect x="5" y="0" width="4" height="14" fill="#17234a"/>
          <rect x="0" y="5" width="14" height="4" fill="#17234a"/>
          <rect x="2" y="2" width="10" height="10" fill="#17234a"/>
          <rect x="5" y="1" width="4" height="12" fill="#00e5ff"/>
          <rect x="1" y="5" width="12" height="4" fill="#00e5ff"/>
          <rect x="3" y="3" width="8" height="8" fill="#00e5ff"/>
          <rect x="5" y="5" width="4" height="4" fill="#ffe3b0"/>
          <rect x="6" y="6" width="2" height="2" fill="#ffffff"/>
        </svg>`,
    })

    offsets.forEach((offsetLng) => {
      L.circle([userLocation.lat, userLocation.lng + offsetLng], {
        radius: Math.max(30, userLocation.accuracy),
        color: '#00e5ff',
        weight: 1,
        opacity: 0.55,
        dashArray: '4 4',
        fillColor: '#00e5ff',
        fillOpacity: 0.1,
        interactive: false,
      }).addTo(group)

      const marker = L.marker([userLocation.lat, userLocation.lng + offsetLng], { icon: userIcon })
      marker.bindTooltip(
        `YOUR LOCATION (${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)})`,
        { direction: 'top', offset: [0, -14], className: 'aegis-tooltip' },
      )
      marker.on('click', () =>
        onSelectMarker({
          id: 'user-location',
          type: 'user_location',
          lat: userLocation.lat,
          lng: userLocation.lng,
          title: 'YOUR LOCATION',
          description: 'Live browser GPS fix (local only; never transmitted).',
          status: 'GPS LOCK',
          region: `±${Math.round(userLocation.accuracy)}m accuracy`,
        }),
      )
      marker.addTo(group)
    })

    return () => {
      group.clearLayers()
    }
  }, [userLocation, worldSpanKey, onSelectMarker])

  // Cursor in SOS drop, origin-pick, or destination-pick mode
  useEffect(() => {
    const el = mapRef.current?.getContainer()
    if (!el) return
    el.style.cursor = sosDropMode || originPickMode || destPickMode ? 'crosshair' : ''
  }, [sosDropMode, originPickMode, destPickMode])

  // Auto-fit map bounds to active route when requested
  useEffect(() => {
    const map = mapRef.current
    if (!fitRouteNonce || !map || calculatedRoutes.length === 0) return
    const target =
      calculatedRoutes.find((r) => r.id === selectedRouteId) ?? calculatedRoutes[0]
    if (!target || target.coordinates.length === 0) return
    const bounds = L.latLngBounds(target.coordinates)
    map.fitBounds(bounds, { padding: [48, 48], animate: true, maxZoom: 15 })
  }, [fitRouteNonce, calculatedRoutes, selectedRouteId])

  // Render pixel markers, threat zones, safe zones, roads, routes across every visible world copy
  useEffect(() => {
    const groups = layerGroupsRef.current
    if (!mapRef.current || !groups.markers) return

    Object.values(groups).forEach((g) => g.clearLayers())
    const offsets = getWrapOffsets(worldSpanKey)

    offsets.forEach((offsetLng) => {
      // 1. Safe Zone Circles
      if (layers.safeZones) {
        safeZones.forEach((zone) => {
          L.circle([zone.lat, zone.lng + offsetLng], {
            radius: zone.radiusMeters * Math.max(0.65, 1 - doomIntensity * 0.25),
            color: '#4caf6a',
            weight: 2,
            dashArray: '6 5',
            fillColor: '#4caf6a',
            fillOpacity: 0.14,
          }).addTo(groups.zones)
        })
      }

      // 2. Threat Circles
      if (layers.threats) {
        threats.forEach((node) => {
          if ((node.activateAtPhase ?? 0) > phaseIndex) return
          if (node.verification === 'UNVERIFIED' && !layers.unverified) return
          L.circle([node.lat, node.lng + offsetLng], {
            radius: node.radiusMeters * (1 + doomIntensity * 0.7),
            color: '#d33a3a',
            weight: 2,
            fillColor: '#d33a3a',
            fillOpacity: 0.14 + doomIntensity * 0.14,
          }).addTo(groups.zones)
        })
      }

      // Population zones use the same Leaflet map and remain independent of other layers.
      if (layers.population) {
        populationLocalities.forEach((locality) => {
          const densityColor =
            locality.estimatedDensityPerKm2 < 10000
              ? '#4caf6a'
              : locality.estimatedDensityPerKm2 < 16000
                ? '#7fc4ee'
                : locality.estimatedDensityPerKm2 < 24000
                  ? '#f08a1c'
                  : '#d33a3a'
          const zone = L.circle([locality.lat, locality.lng + offsetLng], {
            radius: locality.boundaryRadiusMeters,
            color: locality.highPriority ? '#d33a3a' : densityColor,
            weight: selectedPopulationId === locality.id ? 4 : 2,
            dashArray: locality.highPriority ? '4 4' : '7 5',
            fillColor: densityColor,
            fillOpacity: 0.1 + Math.min(0.16, locality.estimatedDensityPerKm2 / 160000),
          })
          zone.bindTooltip(
            `${locality.locality.toUpperCase()} · SIMULATED POP. ${locality.estimatedPopulation.toLocaleString()} · AFFECTED ${locality.affectedPopulation.toLocaleString()} · ${locality.threatSeverity}`,
            { sticky: true, className: 'aegis-tooltip' },
          )
          zone.on('click', () => onSelectPopulationLocality(locality.id))
          zone.addTo(groups.zones)
        })
      }

      // 3. Road Hazards
      if (layers.roads) {
        roads.forEach((road) => {
          const st = getDynamicRoadStatus(road, phaseIndex)
          const color = st === 'BLOCKED' ? '#d33a3a' : st === 'CAUTION' ? '#f08a1c' : '#7fc4ee'
          const shiftedCoords = road.coordinates.map(([lat, lng]) => [lat, lng + offsetLng] as [number, number])
          const poly = L.polyline(shiftedCoords, {
            color,
            weight: st === 'BLOCKED' ? 6 : 4,
            dashArray: st === 'OPEN' ? undefined : '8 6',
          })
          poly.bindTooltip(`${road.name} [${st}]`, { sticky: true, className: 'aegis-tooltip' })
          poly.on('click', () =>
            onSelectMarker({
              id: road.id,
              type: 'road',
              lat: road.coordinates[0][0],
              lng: road.coordinates[0][1],
              title: road.name,
              description: road.reason,
              status: st,
            }),
          )
          poly.addTo(groups.roads)
        })
      }

      // 4. Evacuation Routes (prefer real OSRM calculated routes when present)
      if (layers.routes) {
        if (calculatedRoutes.length > 0) {
          // Draw non-selected alternatives first (subdued)
          calculatedRoutes.forEach((route) => {
            if (route.id === selectedRouteId) return
            const shiftedCoords = route.coordinates.map(([lat, lng]) => [lat, lng + offsetLng] as [number, number])
            const color = route.isBlocked ? '#d33a3a' : '#3f8fc4'
            const poly = L.polyline(shiftedCoords, {
              color,
              weight: 4,
              opacity: 0.48,
              dashArray: '8 8',
            })
            poly.bindTooltip(
              `${route.label} (${route.distanceKm} km · ${route.durationMin} min · ${route.status})`,
              { sticky: true, className: 'aegis-tooltip' },
            )
            poly.on('click', () => onSelectRoute(route.id))
            poly.addTo(groups.routes)
          })

          // Draw selected route prominently on top
          const activeRoute =
            calculatedRoutes.find((r) => r.id === selectedRouteId) ?? calculatedRoutes[0]
          if (activeRoute) {
            const shiftedCoords = activeRoute.coordinates.map(
              ([lat, lng]) => [lat, lng + offsetLng] as [number, number],
            )
            const color =
              activeRoute.isBlocked || activeRoute.status === 'HAZARDOUS'
                ? '#d33a3a'
                : activeRoute.status === 'CAUTION'
                  ? '#f08a1c'
                  : '#4caf6a'
            const poly = L.polyline(shiftedCoords, {
              color,
              weight: 6,
              opacity: 0.96,
              dashArray: activeRoute.isBlocked ? '6 8' : undefined,
            })
            poly.bindTooltip(
              `${activeRoute.label} (${activeRoute.distanceKm} km · ${activeRoute.durationMin} min · ${activeRoute.status})`,
              { sticky: true, className: 'aegis-tooltip' },
            )
            poly.addTo(groups.routes)
          }

          // Origin & Destination markers
          if (routeOrigin) {
            const originIcon = L.divIcon({
              className: 'aegis-div-icon',
              iconSize: [28, 28],
              iconAnchor: [14, 14],
              html: `<div style="width:28px;height:28px;background:#f08a1c;border:3px solid #17234a;color:#0b1230;display:flex;align-items:center;justify-content:center;font-family:'Press Start 2P',monospace;font-size:10px;box-shadow:3px 3px 0 #060a1c;">O</div>`,
            })
            L.marker([routeOrigin.lat, routeOrigin.lng + offsetLng], { icon: originIcon })
              .bindTooltip(`ORIGIN: ${routeOrigin.name}`, { direction: 'top', offset: [0, -14], className: 'aegis-tooltip' })
              .addTo(groups.routes)
          }

          if (routeDestination) {
            const destIcon = L.divIcon({
              className: 'aegis-div-icon',
              iconSize: [28, 28],
              iconAnchor: [14, 14],
              html: `<div style="width:28px;height:28px;background:#4caf6a;border:3px solid #17234a;color:#0b1230;display:flex;align-items:center;justify-content:center;font-family:'Press Start 2P',monospace;font-size:10px;box-shadow:3px 3px 0 #060a1c;">D</div>`,
            })
            L.marker([routeDestination.lat, routeDestination.lng + offsetLng], { icon: destIcon })
              .bindTooltip(`DEST: ${routeDestination.name}`, { direction: 'top', offset: [0, -14], className: 'aegis-tooltip' })
              .addTo(groups.routes)
          }
        } else {
          activeRoutes.forEach((route) => {
            const closed = phaseIndex >= route.compromisedAtPhase
            const shiftedCoords = route.coordinates.map(([lat, lng]) => [lat, lng + offsetLng] as [number, number])
            const poly = L.polyline(shiftedCoords, {
              color: closed ? '#d33a3a' : route.mode === 'PRIMARY' ? '#7fc4ee' : '#4caf6a',
              weight: 5,
              dashArray: closed ? '5 8' : route.mode === 'ALTERNATIVE' ? '10 6' : undefined,
              className: closed ? '' : 'aegis-route-anim',
            })
            poly.bindTooltip(`${route.label} (${route.etaMin}m)`, {
              sticky: true,
              className: 'aegis-tooltip',
            })
            poly.addTo(groups.routes)
          })
        }
      }

      // 5. 32 Static Pixel Markers from markers.json
      STATIC_MARKERS.forEach((item) => {
        if (item.type === 'sos') return
        if (item.type === 'shelter') return
        if (item.type === 'safe_zone' && !layers.safeZones) return
        if (item.type === 'threat') {
          if (item.status === 'UNVERIFIED' && !layers.unverified) return
          if (item.status !== 'UNVERIFIED' && !layers.threats) return
        }
        if (item.type === 'avengers' && !layers.avengers) return

        const marker = L.marker([item.lat, item.lng + offsetLng], {
          icon: createPixelMarkerIcon(
            item.type,
            selectedId === item.id,
            item.type === 'threat',
          ),
        })
        marker.bindTooltip(item.title, {
          direction: 'top',
          offset: [0, -18],
          className: 'aegis-tooltip',
        })
        marker.on('click', () => onSelectMarker(item))
        marker.addTo(groups.markers)
      })

      // 6. Centralized simulated shelters share the existing SAFE ZONES layer.
      if (layers.safeZones && layers.shelters) {
        shelters.forEach((shelter) => {
          const marker = L.marker([shelter.lat, shelter.lng + offsetLng], {
            icon: createPixelMarkerIcon('shelter', selectedId === shelter.id, false),
          })
          marker.bindTooltip(
            `${shelter.name} [SIMULATED · ${shelter.status} · ${shelter.availableCapacity} SPACES]`,
            { direction: 'top', offset: [0, -18], className: 'aegis-tooltip' },
          )
          marker.on('click', () =>
            onSelectMarker({
              id: shelter.id,
              type: 'shelter',
              lat: shelter.lat,
              lng: shelter.lng,
              title: shelter.name,
              description: `${shelter.locality} · FACILITIES, CAPACITY AND THREAT DATA SIMULATED`,
              status: `SIMULATED ${shelter.status}`,
              capacity: `${shelter.availableCapacity} AVAILABLE / ${shelter.totalCapacity} TOTAL`,
              threatLevel: `${shelter.threatExposure}/100 SIMULATED`,
              region: shelter.region,
            }),
          )
          marker.addTo(groups.markers)
        })
      }

      // 7. Dynamic User-Submitted SOS
      if (layers.sos) {
        sosReports
          .filter((s) => s.status !== 'RESOLVED' && (s.activateAtPhase ?? 0) <= phaseIndex)
          .forEach((sos) => {
            const marker = L.marker([sos.lat, sos.lng + offsetLng], {
              icon: createPixelMarkerIcon('sos', selectedId === sos.id, true, sos.severity),
            })
            marker.bindTooltip(`SOS ${sos.severity}: ${sos.caller} [${sos.status}]`, {
              direction: 'top',
              offset: [0, -18],
              className: 'aegis-tooltip',
            })
            marker.on('click', () =>
              onSelectMarker({
                id: sos.id,
                type: 'sos',
                lat: sos.lat,
                lng: sos.lng,
                title: sos.caller,
                description: sos.description,
                status: sos.status,
                category: sos.category,
                severity: sos.severity,
                createdAt: sos.createdAt,
                assignedTeam: rescueTeams.find((team) => team.id === sos.assignedTeamId)?.name,
              }),
            )
            marker.addTo(groups.markers)
          })
      }

      // 8. Panvel / New Panvel Demo Region Catalog Locations
      panvelLocations.forEach((loc) => {
        const isSafeCategory = loc.category === 'SHELTERS' || loc.category === 'SAFE ZONES'
        if (isSafeCategory && !layers.safeZones) return
        if (!isSafeCategory && !layers.avengers) return

        const iconType: PixelMarkerType =
          loc.category === 'SHELTERS'
            ? 'shelter'
            : loc.category === 'SAFE ZONES'
              ? 'safe_zone'
              : 'avengers'

        const marker = L.marker([loc.lat, loc.lng + offsetLng], {
          icon: createPixelMarkerIcon(iconType, selectedId === loc.id, false),
        })
        const tag = loc.isSimulated ? 'SIMULATED' : 'REAL'
        marker.bindTooltip(`${loc.name} [${loc.category} · ${tag}]`, {
          direction: 'top',
          offset: [0, -18],
          className: 'aegis-tooltip',
        })
        marker.on('click', () =>
          onSelectMarker({
            id: loc.id,
            type: isSafeCategory ? (loc.category === 'SHELTERS' ? 'shelter' : 'safe_zone') : 'catalog',
            lat: loc.lat,
            lng: loc.lng,
            title: loc.name,
            description: `${loc.address} [${tag} LOCATION]`,
            status: loc.isSimulated
              ? `SIMULATED ${loc.category}`
              : `${loc.category} · NOT A VERIFIED SHELTER`,
            capacity:
              loc.isSimulated && loc.capacity
                ? `${loc.baseOccupancy ?? 0}/${loc.capacity} (SIMULATED)`
                : undefined,
            region: loc.locality,
          }),
        )
        marker.addTo(groups.markers)
      })
    })
  }, [
    threats,
    shelters,
    safeZones,
    roads,
    avengers,
    sosReports,
    rescueTeams,
    populationLocalities,
    selectedPopulationId,
    onSelectPopulationLocality,
    activeRoutes,
    calculatedRoutes,
    selectedRouteId,
    routeOrigin,
    routeDestination,
    panvelLocations,
    layers,
    phaseIndex,
    doomIntensity,
    selectedId,
    worldSpanKey,
    onSelectMarker,
    onSelectRoute,
  ])

  return (
    <div className="relative z-0 w-full h-full isolate">
      <div ref={containerRef} className="w-full h-full" />

      {/* 3 × 7 tactical grid and pixelated top/left measurement scales */}
      <TacticalGridOverlay bounds={currentBounds} doom={doomIntensity >= 0.55} />

      {(sosDropMode || originPickMode || destPickMode) && (
        <div className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 z-[15] px-3 py-1.5 bg-[#f08a1c] border-3 border-[#17234a] font-pixel text-[8px] text-[#0b1230] uppercase shadow-[3px_3px_0_#060a1c]">
          {originPickMode
            ? 'Click Map to Set Evacuation Origin'
            : destPickMode
              ? 'Click Map to Set Evacuation Destination'
              : 'Click Map to Pin SOS Signal'}
        </div>
      )}
    </div>
  )
}
