import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ShieldAlert } from 'lucide-react'
import {
  AVENGERS_ROSTER,
  AvengerUnit,
  DOOM_PHASES,
  EVAC_ORIGINS,
  EVAC_ROUTES,
  MAP_PRESETS,
  MapLayerKey,
  ROAD_HAZARDS,
  SAFE_ZONES,
  SHELTER_SITES,
  ShelterSite,
  THREAT_NODES,
  ThreatNode,
} from './data/intel'
import {
  INITIAL_RESCUE_TEAMS,
  INITIAL_SOS_REQUESTS,
  PILLAI_DEMO_COORDINATES,
  RescueTeam,
  SosRequest,
  SosStatus,
} from './data/rescue'
import { ConsoleFrame } from './components/ConsoleFrame'
import { CategoryFilters, CategoryFilterState } from './components/CategoryFilters'
import { TacticalMap, UserLocationState } from './components/TacticalMap'
import { MarkerPopup, MarkerRecord } from './components/MarkerPopup'
import { ActivityTicker } from './components/ActivityTicker'
import { SoundToggle } from './components/SoundToggle'
import { CharacterSprite } from './components/CharacterSprite'
import { MapViewport, RadarMarker, TacticalRadar } from './components/TacticalRadar'
import markersJson from './data/markers.json'
import { NavigationMenu, RetroPanelId } from './components/NavigationMenu'
import { InScreenPage } from './components/InScreenPage'
import { CatalogLocation, PANVEL_LOCATIONS } from './data/panvel'
import {
  EvacuationOperation,
  POPULATION_LOCALITY_DEMO_DATA,
  PopulationLocalityStats,
} from './data/population'
import {
  BroadcastCategory,
  BroadcastScope,
  EmergencyBroadcast,
  EmergencyBroadcastInput,
  ManualBroadcastInput,
  NewSurvivorMessage,
  SurvivorMessage,
  createEmergencyBroadcast,
  createSurvivorMessage,
} from './data/communications'
import { BootSequence } from './components/BootSequence'
import { WelcomeModal } from './components/WelcomeModal'
import {
  EvaluatedRoute,
  RoutePoint,
  RouteStep,
  evaluateRoutesSafety,
  fetchRoadRoutes,
  getDynamicRoadStatus,
  haversineMeters,
} from './services/routing'
import { assignEvacuees } from './services/shelterIntelligence'
import { RescueCoordinationModuleProps } from './components/modules/RescueCoordinationModule'
import { PopulationIntelligenceModuleProps } from './components/modules/PopulationIntelligenceModule'
import {
  advanceSosRequest,
  createSosRequest,
  dispatchRescueTeam,
  releaseRescueTeam,
  SosDraft,
  SosDraftLocation,
} from './services/rescueCoordination'
import {
  calculatePopulationLocalities,
  completeEvacuationOperation,
  createEvacuationOperation,
  getEvacuationShelterRecommendations,
  getShelterReservedCapacity,
  pauseEvacuationOperation,
  processEvacuationArrivals,
  reassignEvacuationDestination,
  startEvacuationOperation,
} from './services/populationIntelligence'

const TICKER_MESSAGES = [
  'STARK DEFENSE NETWORK ONLINE',
  'SIMULATED PROTOTYPE DATA — HACKATHON DEMO',
  'GLOBAL THREAT LEVEL ELEVATED',
  'DOOM ACTIVITY DETECTED IN LATVERIA',
  'EVACUATION ROUTES UPDATED',
  'NEW SAFE ZONES AVAILABLE',
  'AVENGERS RESPONSE IN PROGRESS',
]

const EMPTY_SOS_DRAFT = {
  caller: '',
  category: 'MEDICAL' as const,
  severity: 'HIGH' as const,
  description: '',
  location: null as SosDraftLocation | null,
}
const POPULATION_DEMO_PHASE_INDEX = 2
const POPULATION_DEMO_TARGET = 160
const THREAT_SEVERITY_RANK: Record<ThreatNode['severity'], number> = {
  NOMINAL: 0,
  ELEVATED: 1,
  HIGH: 2,
  CRITICAL: 3,
}

const getRegionalScope = (label: string): BroadcastScope => {
  const locality = label.split('/')[0].trim()
  const region = /panvel|kamothe|kalamboli|khandeshwar/i.test(label)
    ? 'PANVEL'
    : /navi mumbai|belapur|nerul|vashi|taloja|kharghar|seawoods|sanpada|juinagar/i.test(label)
      ? 'NAVI MUMBAI'
      : /london|greenwich|westminster|thames|docklands|heathrow|camden/i.test(label)
        ? 'LONDON'
        : label.toUpperCase()

  return { level: 'REGIONAL', region, locality }
}

export default function App() {
  const [booted, setBooted] = useState(false)
  const [mapReady, setMapReady] = useState(false)
  const [mapInitializationError, setMapInitializationError] = useState<string | null>(null)
  const [mapMountKey, setMapMountKey] = useState(0)
  const [showWelcome, setShowWelcome] = useState(false)
  const [navOpen, setNavOpen] = useState(false)
  const [activePanel, setActivePanel] = useState<RetroPanelId>('map')
  const handleBootComplete = useCallback(() => setBooted(true), [])
  const handleMapReady = useCallback(() => {
    setMapInitializationError(null)
    setMapReady(true)
  }, [])
  const handleMapInitializationError = useCallback((error: Error) => {
    setMapReady(false)
    setMapInitializationError(error.message)
  }, [])
  const handleRetryMapInitialization = useCallback(() => {
    setMapInitializationError(null)
    setMapReady(false)
    setMapMountKey((key) => key + 1)
  }, [])

  const [categoryFilters, setCategoryFilters] = useState<CategoryFilterState>({
    safeZones: true,
    threats: true,
    operations: true,
  })

  const [layers, setLayers] = useState<Record<MapLayerKey, boolean>>({
    threats: true,
    unverified: true,
    shelters: true,
    safeZones: true,
    roads: true,
    routes: true,
    avengers: true,
    sos: true,
    population: false,
  })

  const [selectedMarker, setSelectedMarker] = useState<MarkerRecord | null>(null)
  const [mapViewport, setMapViewport] = useState<MapViewport>({
    center: { lat: 34, lng: 10 },
    zoom: 3,
    bounds: { north: 68, south: -16, east: 95, west: -75 },
  })
  const [viewportTarget, setViewportTarget] = useState<{
    center: [number, number]
    zoom?: number
    animate?: boolean
    nonce: number
  } | null>(null)
  const [globalViewNonce, setGlobalViewNonce] = useState(0)
  const [userLocation, setUserLocation] = useState<UserLocationState | null>(null)
  const [locating, setLocating] = useState(false)
  const [geoError, setGeoError] = useState<string | null>(null)
  const geoErrorTimerRef = useRef<number | null>(null)
  const isMountedRef = useRef(true)
  const [zoomCommand, setZoomCommand] = useState<{ delta: number; nonce: number } | null>(null)

  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
      if (geoErrorTimerRef.current !== null) {
        window.clearTimeout(geoErrorTimerRef.current)
      }
    }
  }, [])

  const [threats, setThreats] = useState<ThreatNode[]>(THREAT_NODES)
  const [shelters, setShelters] = useState<ShelterSite[]>(SHELTER_SITES)
  const [shelterError, setShelterError] = useState<string | null>(null)
  const [evacuationOperations, setEvacuationOperations] = useState<EvacuationOperation[]>([])
  const [populationError, setPopulationError] = useState<string | null>(null)
  const [selectedPopulationId, setSelectedPopulationId] = useState('new-panvel')
  const [roster, setRoster] = useState<AvengerUnit[]>(AVENGERS_ROSTER)
  const [sosRequests, setSosRequests] = useState<SosRequest[]>(INITIAL_SOS_REQUESTS)
  const [rescueTeams, setRescueTeams] = useState<RescueTeam[]>(INITIAL_RESCUE_TEAMS)
  const [selectedSosId, setSelectedSosId] = useState<string | null>(null)
  const [sosDraft, setSosDraft] = useState<SosDraft>(EMPTY_SOS_DRAFT)
  const [sosError, setSosError] = useState<string | null>(null)
  const [sosDropMode, setSosDropMode] = useState(false)

  const [originId, setOriginId] = useState('panvel-pillai')
  const [destShelterId, setDestShelterId] = useState('panvel-railway')
  const [customOrigin, setCustomOrigin] = useState<RoutePoint | null>(null)
  const [customDest, setCustomDest] = useState<RoutePoint | null>(null)
  const [originPickMode, setOriginPickMode] = useState(false)
  const [destPickMode, setDestPickMode] = useState(false)
  const [extraCatalogLocations, setExtraCatalogLocations] = useState<CatalogLocation[]>([])

  // Real OSRM routing state
  const [rawRoadRoutes, setRawRoadRoutes] = useState<
    { coordinates: [number, number][]; distanceKm: number; durationMin: number; steps: RouteStep[] }[]
  >([])
  const [calculatedRoutes, setCalculatedRoutes] = useState<EvaluatedRoute[]>([])
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null)
  const [activeRouteEndpoints, setActiveRouteEndpoints] = useState<{
    origin: RoutePoint
    destination: RoutePoint
  } | null>(null)
  const [rescueRouteRequestId, setRescueRouteRequestId] = useState<string | null>(null)
  const [routeLoading, setRouteLoading] = useState(false)
  const [routeError, setRouteError] = useState<string | null>(null)
  const [recalcNotice, setRecalcNotice] = useState<string | null>(null)
  const [fitRouteNonce, setFitRouteNonce] = useState(0)
  const routeAbortRef = useRef<AbortController | null>(null)

  const [phaseIndex, setPhaseIndex] = useState(0)
  const [simPlaying, setSimPlaying] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(false)
  const [threatWarning, setThreatWarning] = useState<{ id: number; phaseIndex: number } | null>(null)
  const [broadcasts, setBroadcasts] = useState<EmergencyBroadcast[]>([])
  const [survivorMessages, setSurvivorMessages] = useState<SurvivorMessage[]>([])
  const [operatorAuthorized, setOperatorAuthorized] = useState(false)
  const [criticalBroadcastNotice, setCriticalBroadcastNotice] =
    useState<EmergencyBroadcast | null>(null)
  const phaseIndexRef = useRef(phaseIndex)
  const threatWarningTimerRef = useRef<number | null>(null)
  const threatWarningIdRef = useRef(0)
  const warningSoundPlayerRef = useRef<(() => void) | null>(null)
  const criticalNoticeTimerRef = useRef<number | null>(null)
  const simulationRunRef = useRef(0)
  const publishedCommunicationEventsRef = useRef(new Set<string>())
  const submittedSurvivorSignaturesRef = useRef(new Set<string>())
  const previousRoadPhaseRef = useRef(phaseIndex)
  const previousThreatSeverityRef = useRef(
    new Map(THREAT_NODES.map((threat) => [threat.id, threat.severity])),
  )
  const previousShelterStatusRef = useRef(
    new Map(SHELTER_SITES.map((shelter) => [shelter.id, shelter.status])),
  )
  const previousSosStatusRef = useRef(
    new Map(INITIAL_SOS_REQUESTS.map((request) => [request.id, request.status])),
  )
  const previousEvacuationStatusRef = useRef(
    new Map<string, EvacuationOperation['status']>(),
  )
  const registerWarningSoundPlayer = useCallback((play: (() => void) | null) => {
    warningSoundPlayerRef.current = play
  }, [])
  const clearCriticalBroadcastNotice = useCallback(() => {
    if (criticalNoticeTimerRef.current !== null) {
      window.clearTimeout(criticalNoticeTimerRef.current)
      criticalNoticeTimerRef.current = null
    }
    setCriticalBroadcastNotice(null)
  }, [])

  const publishBroadcast = useCallback(
    (input: EmergencyBroadcastInput): EmergencyBroadcast | null => {
      if (
        input.dedupeKey &&
        publishedCommunicationEventsRef.current.has(input.dedupeKey)
      ) {
        return null
      }

      const broadcast = createEmergencyBroadcast(input)
      if (input.dedupeKey) {
        publishedCommunicationEventsRef.current.add(input.dedupeKey)
      }
      setBroadcasts((previous) => [broadcast, ...previous])

      if (broadcast.severity === 'CRITICAL') {
        if (criticalNoticeTimerRef.current !== null) {
          window.clearTimeout(criticalNoticeTimerRef.current)
        }
        setCriticalBroadcastNotice(broadcast)
        criticalNoticeTimerRef.current = window.setTimeout(() => {
          setCriticalBroadcastNotice((active) => (active?.id === broadcast.id ? null : active))
          criticalNoticeTimerRef.current = null
        }, 4500)
        if (
          soundEnabled &&
          !broadcast.dedupeKey?.startsWith('doom-locality-')
        ) {
          warningSoundPlayerRef.current?.()
        }
      }

      return broadcast
    },
    [soundEnabled],
  )

  const transitionToPhase = useCallback(
    (requestedPhaseIndex: number) => {
      const nextPhaseIndex = Math.max(
        0,
        Math.min(DOOM_PHASES.length - 1, Math.floor(requestedPhaseIndex)),
      )
      const previousPhaseIndex = phaseIndexRef.current
      if (nextPhaseIndex === previousPhaseIndex) {
        if (nextPhaseIndex === 0) {
          if (threatWarningTimerRef.current !== null) {
            window.clearTimeout(threatWarningTimerRef.current)
            threatWarningTimerRef.current = null
          }
          setThreatWarning(null)
        }
        return
      }

      phaseIndexRef.current = nextPhaseIndex
      setPhaseIndex(nextPhaseIndex)

      if (threatWarningTimerRef.current !== null) {
        window.clearTimeout(threatWarningTimerRef.current)
        threatWarningTimerRef.current = null
      }

      if (nextPhaseIndex === 0) {
        setThreatWarning(null)
        return
      }

      if (previousPhaseIndex === 0) simulationRunRef.current += 1
      const warningId = ++threatWarningIdRef.current
      setThreatWarning({ id: warningId, phaseIndex: nextPhaseIndex })
      threatWarningTimerRef.current = window.setTimeout(() => {
        setThreatWarning((activeWarning) =>
          activeWarning?.id === warningId ? null : activeWarning,
        )
        threatWarningTimerRef.current = null
      }, 1750)

      if (soundEnabled) warningSoundPlayerRef.current?.()

      const enteringLocalities = THREAT_NODES.filter(
        (threat) =>
          threat.id.startsWith('sim-') && threat.activateAtPhase === nextPhaseIndex,
      )
      for (const threat of enteringLocalities) {
        publishBroadcast({
          title: `SIMULATED THREAT ENTRY — ${threat.region.toUpperCase()}`,
          message: `DOOM ACTIVITY ENTERED ${threat.region.toUpperCase()}. FOLLOW LOCAL EVACUATION GUIDANCE; CONDITIONS ARE SIMULATED.`,
          severity: 'CRITICAL',
          category: 'THREAT',
          scope: getRegionalScope(threat.region),
          source: 'SYSTEM',
          dedupeKey: `doom-locality-${threat.id}-run-${simulationRunRef.current}`,
        })
      }
    },
    [publishBroadcast, soundEnabled],
  )

  useEffect(
    () => () => {
      if (threatWarningTimerRef.current !== null) {
        window.clearTimeout(threatWarningTimerRef.current)
      }
      if (criticalNoticeTimerRef.current !== null) {
        window.clearTimeout(criticalNoticeTimerRef.current)
      }
    },
    [],
  )

  const phase = DOOM_PHASES[phaseIndex]
  const doomIntensity = phase.intensity
  const isDoom = phaseIndex >= 2
  const populationLocalities = useMemo(
    () =>
      calculatePopulationLocalities(
        shelters,
        threats,
        phaseIndex,
        doomIntensity,
        evacuationOperations,
      ),
    [shelters, threats, phaseIndex, doomIntensity, evacuationOperations],
  )
  const getApproximateLocalityScope = useCallback(
    (lat: number, lng: number): BroadcastScope => {
      const nearest = populationLocalities.reduce((closest, locality) =>
        haversineMeters([lat, lng], [locality.lat, locality.lng]) <
        haversineMeters([lat, lng], [closest.lat, closest.lng])
          ? locality
          : closest,
      )
      return {
        level: 'LOCALITY',
        region: nearest.region,
        locality: nearest.locality,
      }
    },
    [populationLocalities],
  )

  const activeRoutes = useMemo(
    () => EVAC_ROUTES.filter((r) => r.fromId === originId && r.toId === destShelterId),
    [originId, destShelterId],
  )

  const allPanvelLocations = useMemo<CatalogLocation[]>(
    () => [...PANVEL_LOCATIONS, ...extraCatalogLocations],
    [extraCatalogLocations],
  )

  const originOptions = useMemo<RoutePoint[]>(() => {
    const list: RoutePoint[] = [
      ...allPanvelLocations.map((loc) => ({
        id: loc.id,
        name: `${loc.name} (${loc.isSimulated ? 'SIMULATED' : loc.category})`,
        lat: loc.lat,
        lng: loc.lng,
        kind: 'catalog' as const,
      })),
      ...EVAC_ORIGINS.map((o) => ({
        id: o.id,
        name: o.name,
        lat: o.lat,
        lng: o.lng,
        kind: 'origin' as const,
      })),
    ]
    if (userLocation) {
      list.unshift({
        id: 'user-gps',
        name: `My Location (${userLocation.lat.toFixed(3)}, ${userLocation.lng.toFixed(3)})`,
        lat: userLocation.lat,
        lng: userLocation.lng,
        kind: 'custom',
      })
    }
    if (customOrigin) {
      list.unshift(customOrigin)
    }
    return list
  }, [allPanvelLocations, userLocation, customOrigin])

  const destinationOptions = useMemo<RoutePoint[]>(() => {
    const list: RoutePoint[] = [
      ...allPanvelLocations.map((loc) => ({
        id: loc.id,
        name: `${loc.name} (${loc.isSimulated ? 'SIMULATED' : loc.category})`,
        lat: loc.lat,
        lng: loc.lng,
        kind: 'catalog' as const,
      })),
      ...shelters.map((s) => ({
        id: s.id,
        name: s.name,
        lat: s.lat,
        lng: s.lng,
        kind: 'shelter' as const,
      })),
      ...SAFE_ZONES.map((z) => ({
        id: z.id,
        name: z.name,
        lat: z.lat,
        lng: z.lng,
        kind: 'safe_zone' as const,
      })),
    ]
    if (customDest) {
      list.unshift(customDest)
    }
    return list
  }, [allPanvelLocations, customDest, shelters])

  const shelterOrigin = useMemo<RoutePoint | null>(() => {
    if (userLocation) {
      return {
        id: 'user-gps',
        name: 'MY LOCATION',
        lat: userLocation.lat,
        lng: userLocation.lng,
        kind: 'custom',
      }
    }
    return originOptions.find((origin) => origin.id === originId) ?? originOptions[0] ?? null
  }, [userLocation, originOptions, originId])

  // Clean up any in-flight routing request on unmount
  useEffect(() => {
    return () => {
      routeAbortRef.current?.abort()
    }
  }, [])

  // Debounced DOOM reassessment when phase/threats change while a route is active
  useEffect(() => {
    if (rawRoadRoutes.length === 0 || !activeRouteEndpoints) return
    const timer = window.setTimeout(() => {
      const reassessed = evaluateRoutesSafety(
        rawRoadRoutes,
        activeRouteEndpoints.destination,
        phaseIndex,
        doomIntensity,
        threats,
        ROAD_HAZARDS,
        shelters,
      )
      setCalculatedRoutes(reassessed)
      const current = reassessed.find((r) => r.id === selectedRouteId) ?? reassessed[0]
      if (current && (current.isBlocked || current.status === 'HAZARDOUS')) {
        const safer = reassessed.find((r) => !r.isBlocked && r.status !== 'HAZARDOUS')
        if (safer && safer.id !== current.id) {
          setSelectedRouteId(safer.id)
          setRecalcNotice(
            `DOOM ESCALATION (${phase.code}): Previous route compromised. Switched to ${safer.label} (${safer.status}).`,
          )
        } else {
          setRecalcNotice(
            `WARNING (${phase.code}): Active route is ${current.status}. Review alternative corridors.`,
          )
        }
      } else if (phaseIndex > 0) {
        setRecalcNotice(`Route reassessed for ${phase.code}: ${current?.status ?? 'UPDATED'}.`)
      } else {
        setRecalcNotice(null)
      }
    }, 350)
    return () => window.clearTimeout(timer)
  }, [
    phaseIndex,
    doomIntensity,
    threats,
    shelters,
    rawRoadRoutes,
    activeRouteEndpoints,
    selectedRouteId,
    phase.code,
  ])

  const radarMarkers = useMemo<RadarMarker[]>(() => {
    const base = (markersJson as (RadarMarker & { status?: string })[]).filter((m) => {
      if (m.type === 'sos') return false
      if (m.type === 'shelter') return false
      if (m.type === 'safe_zone' && !layers.safeZones) return false
      if (m.type === 'threat') {
        if (m.status === 'UNVERIFIED' && !layers.unverified) return false
        if (m.status !== 'UNVERIFIED' && !layers.threats) return false
      }
      if (m.type === 'avengers' && !layers.avengers) return false
      return true
    })
    const dynamicSos: RadarMarker[] = layers.sos
      ? sosRequests
          .filter((s) => s.status !== 'RESOLVED' && (s.activateAtPhase ?? 0) <= phaseIndex)
          .map((s) => ({ id: s.id, type: 'sos', lat: s.lat, lng: s.lng }))
      : []
    const panvelRadar: RadarMarker[] = allPanvelLocations
      .filter((loc) => {
        const isSafe = loc.category === 'SHELTERS' || loc.category === 'SAFE ZONES'
        return isSafe ? layers.safeZones : layers.avengers
      })
      .map((loc) => ({
        id: loc.id,
        type:
          loc.category === 'SHELTERS'
            ? 'shelter'
            : loc.category === 'SAFE ZONES'
              ? 'safe_zone'
              : 'avengers',
        lat: loc.lat,
        lng: loc.lng,
      }))
    const dynamicShelterRadar: RadarMarker[] =
      layers.safeZones && layers.shelters
        ? shelters.map((shelter) => ({
            id: shelter.id,
            type: 'shelter',
            lat: shelter.lat,
            lng: shelter.lng,
          }))
        : []
    return [...base, ...dynamicSos, ...panvelRadar, ...dynamicShelterRadar]
  }, [layers, sosRequests, phaseIndex, allPanvelLocations, shelters])

  const dynamicTicker = useMemo(() => {
    if (phaseIndex >= 3) {
      return [
        `ALERT: ${phase.label}`,
        `GRID INTEGRITY ${phase.gridIntegrity}%`,
        `RIFT ENERGY ${phase.riftEnergy}%`,
        'PRIMARY EVAC CORRIDORS COMPROMISED',
        'USE ALTERNATIVE SAFE ROUTES',
        'AVENGERS INTERCEPT ACTIVE',
      ]
    }
    return TICKER_MESSAGES
  }, [phaseIndex, phase])

  // Auto-advance DOOM simulation
  useEffect(() => {
    if (!simPlaying) return
    const id = window.setInterval(() => {
      const currentPhaseIndex = phaseIndexRef.current
      if (currentPhaseIndex >= DOOM_PHASES.length - 1) {
        setSimPlaying(false)
        return
      }
      transitionToPhase(currentPhaseIndex + 1)
    }, 2800)
    return () => window.clearInterval(id)
  }, [simPlaying, transitionToPhase])

  useEffect(() => {
    const previousPhase = previousRoadPhaseRef.current
    if (phaseIndex > previousPhase) {
      for (const road of ROAD_HAZARDS) {
        const wasBlocked = getDynamicRoadStatus(road, previousPhase) === 'BLOCKED'
        const isBlocked = getDynamicRoadStatus(road, phaseIndex) === 'BLOCKED'
        if (wasBlocked || !isBlocked) continue

        const scope =
          road.id === 'sim-road-kamothe'
            ? getRegionalScope('Kamothe')
            : road.id === 'sim-road-belapur'
              ? getRegionalScope('CBD Belapur')
              : getRegionalScope(road.name)
        publishBroadcast({
          title: `ROAD CLOSURE — ${road.name.toUpperCase()}`,
          message: `${road.name} IS NOW BLOCKED IN THE SIMULATION. ${road.reason}`,
          severity: 'WARNING',
          category: 'ROAD',
          scope,
          source: 'SYSTEM',
          dedupeKey: `road-blocked-${road.id}-run-${simulationRunRef.current}`,
        })
      }
    }
    previousRoadPhaseRef.current = phaseIndex
  }, [phaseIndex, publishBroadcast])

  useEffect(() => {
    for (const threat of threats) {
      const previousSeverity = previousThreatSeverityRef.current.get(threat.id)
      if (
        previousSeverity !== undefined &&
        THREAT_SEVERITY_RANK[threat.severity] > THREAT_SEVERITY_RANK[previousSeverity]
      ) {
        publishBroadcast({
          title: `THREAT ESCALATION — ${threat.name.toUpperCase()}`,
          message: `THREAT SEVERITY INCREASED FROM ${previousSeverity} TO ${threat.severity}.`,
          severity: 'WARNING',
          category: 'THREAT',
          scope: getRegionalScope(threat.region),
          source: 'SYSTEM',
          dedupeKey: `threat-escalation-${threat.id}-${previousSeverity}-${threat.severity}`,
        })
      }
      previousThreatSeverityRef.current.set(threat.id, threat.severity)
    }
  }, [threats, publishBroadcast])

  useEffect(() => {
    for (const shelter of shelters) {
      const previousStatus = previousShelterStatusRef.current.get(shelter.id)
      if (
        shelter.status !== previousStatus &&
        (shelter.status === 'NEAR FULL' || shelter.status === 'FULL')
      ) {
        publishBroadcast({
          title: `SHELTER CAPACITY — ${shelter.name}`,
          message: `${shelter.locality}: ${shelter.status}. ${shelter.availableCapacity} SIMULATED SPACES REMAIN.`,
          severity: shelter.status === 'FULL' ? 'CRITICAL' : 'WARNING',
          category: 'SHELTER',
          scope: {
            level: 'LOCALITY',
            region: shelter.region,
            locality: shelter.locality,
          },
          source: 'SYSTEM',
          dedupeKey: `shelter-status-${shelter.id}-${shelter.status}-run-${simulationRunRef.current}`,
        })
      }
      previousShelterStatusRef.current.set(shelter.id, shelter.status)
    }
  }, [shelters, publishBroadcast])

  useEffect(() => {
    for (const request of sosRequests) {
      const previousStatus = previousSosStatusRef.current.get(request.id)
      if (previousStatus === undefined) {
        const scope = getApproximateLocalityScope(request.lat, request.lng)
        publishBroadcast({
          title: `NEW SOS — ${request.category}`,
          message: `${request.severity} ${request.category} REQUEST RECEIVED NEAR ${scope.locality}. SIMULATED RESCUE COORDINATION ALERT.`,
          severity: request.severity === 'CRITICAL' ? 'CRITICAL' : 'WARNING',
          category: 'RESCUE',
          scope,
          source: 'SYSTEM',
          dedupeKey: `sos-created-${request.id}`,
        })
      } else if (
        previousStatus !== 'TEAM DISPATCHED' &&
        request.status === 'TEAM DISPATCHED'
      ) {
        const scope = getApproximateLocalityScope(request.lat, request.lng)
        publishBroadcast({
          title: `RESCUE TEAM DISPATCHED — ${request.id.toUpperCase()}`,
          message: `A SIMULATED RESCUE TEAM IS EN ROUTE NEAR ${scope.locality}.`,
          severity: 'WARNING',
          category: 'RESCUE',
          scope,
          source: 'SYSTEM',
          dedupeKey: `sos-dispatched-${request.id}`,
        })
      }
      previousSosStatusRef.current.set(request.id, request.status)
    }
  }, [getApproximateLocalityScope, sosRequests, publishBroadcast])

  useEffect(() => {
    for (const operation of evacuationOperations) {
      const previousStatus = previousEvacuationStatusRef.current.get(operation.id)
      if (operation.status === 'IN_PROGRESS' && previousStatus !== 'IN_PROGRESS') {
        publishBroadcast({
          title: `EVACUATION OPERATION STARTED — ${operation.locality}`,
          message: `${operation.targetEvacuees} SIMULATED EVACUEES ASSIGNED TO OPERATION ${operation.id}.`,
          severity: 'WARNING',
          category: 'EVACUATION',
          scope: getRegionalScope(operation.locality),
          source: 'SYSTEM',
          dedupeKey: `evacuation-start-${operation.id}`,
        })
      } else if (
        operation.status === 'COMPLETED' &&
        previousStatus !== 'COMPLETED'
      ) {
        publishBroadcast({
          title: `EVACUATION OPERATION COMPLETED — ${operation.locality}`,
          message: `${operation.evacuatedCount} SIMULATED PEOPLE REACHED THE ASSIGNED DESTINATION.`,
          severity: 'INFO',
          category: 'EVACUATION',
          scope: getRegionalScope(operation.locality),
          source: 'SYSTEM',
          dedupeKey: `evacuation-complete-${operation.id}`,
        })
      }
      previousEvacuationStatusRef.current.set(operation.id, operation.status)
    }
  }, [evacuationOperations, publishBroadcast])

  const flyTo = useCallback((center: [number, number], zoom: number) => {
    setViewportTarget({ center, zoom, nonce: Date.now() })
  }, [])

  const handleToggleCategory = useCallback((key: keyof CategoryFilterState) => {
    setCategoryFilters((prev) => {
      const next = { ...prev, [key]: !prev[key] }
      setLayers((l) => {
        if (key === 'safeZones') return { ...l, safeZones: next.safeZones, shelters: next.safeZones }
        if (key === 'threats') return { ...l, threats: next.threats, unverified: next.threats, roads: next.threats }
        return { ...l, avengers: next.operations, sos: next.operations, routes: next.operations }
      })
      return next
    })
  }, [])

  const handleToggleLayer = useCallback((key: MapLayerKey) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }))
  }, [])

  const handleSelectPreset = useCallback(
    (id: string) => {
      if (id === 'global') {
        setGlobalViewNonce((n) => n + 1)
        return
      }
      const p = MAP_PRESETS.find((m) => m.id === id)
      if (p) flyTo(p.center, p.zoom)
    },
    [flyTo],
  )

  const handleGlobalView = useCallback(() => {
    setGlobalViewNonce((n) => n + 1)
  }, [])

  const showGeoError = useCallback((msg: string) => {
    if (geoErrorTimerRef.current !== null) {
      window.clearTimeout(geoErrorTimerRef.current)
    }
    setGeoError(msg)
    geoErrorTimerRef.current = window.setTimeout(() => {
      if (isMountedRef.current) setGeoError(null)
      geoErrorTimerRef.current = null
    }, 5000)
  }, [])

  const locateCurrentPosition = useCallback(
    (onLocation: (location: UserLocationState) => void, onError?: (message: string) => void) => {
      if (geoErrorTimerRef.current !== null) {
        window.clearTimeout(geoErrorTimerRef.current)
        geoErrorTimerRef.current = null
      }
      setGeoError(null)

      if (typeof navigator === 'undefined' || !navigator.geolocation) {
        const message = 'Geolocation is not supported by your browser.'
        setLocating(false)
        showGeoError(message)
        onError?.(message)
        return
      }

      setLocating(true)
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          if (!isMountedRef.current) return
          const { latitude, longitude, accuracy } = pos.coords
          const location = { lat: latitude, lng: longitude, accuracy }
          setUserLocation(location)
          setViewportTarget({
            center: [latitude, longitude],
            zoom: 15,
            animate: true,
            nonce: Date.now(),
          })
          setSelectedMarker({
            id: 'user-location',
            type: 'user_location',
            lat: latitude,
            lng: longitude,
            title: 'YOUR LOCATION',
            description: 'Live browser GPS fix (local only; never transmitted).',
            status: 'GPS LOCK',
            region: `±${Math.round(accuracy)}m accuracy`,
          })
          setLocating(false)
          onLocation(location)
        },
        (err) => {
          if (!isMountedRef.current) return
          setLocating(false)
          const msg =
            err.code === err.PERMISSION_DENIED
              ? 'Location permission denied. Enable access in browser settings.'
              : err.code === err.POSITION_UNAVAILABLE
                ? 'Location unavailable. Unable to determine your position.'
                : err.code === err.TIMEOUT
                  ? 'Location request timed out. Please try again.'
                  : 'Unable to determine your location right now.'
          showGeoError(msg)
          onError?.(msg)
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
      )
    },
    [showGeoError],
  )

  const handleMyLocation = useCallback(() => {
    locateCurrentPosition(() => undefined)
  }, [locateCurrentPosition])

  const handleUseSosLocation = useCallback(() => {
    setSosError(null)
    locateCurrentPosition(
      ({ lat, lng }) =>
        setSosDraft((draft) => ({
          ...draft,
          location: { lat, lng, source: 'GPS', label: 'CURRENT GPS FIX' },
        })),
      setSosError,
    )
  }, [locateCurrentPosition])

  const handleNavSelect = useCallback((panel: RetroPanelId) => {
    setActivePanel(panel)
  }, [])

  const handleCreateAuthorityBroadcast = useCallback(
    (input: ManualBroadcastInput): string | null => {
      if (!operatorAuthorized) return 'DEMO OPERATOR AUTHORIZATION REQUIRED.'
      if (!input.title.trim() || !input.message.trim()) {
        return 'TITLE AND MESSAGE ARE REQUIRED.'
      }
      if (input.title.trim().length > 64 || input.message.trim().length > 240) {
        return 'TITLE OR MESSAGE EXCEEDS THE ALLOWED LENGTH.'
      }
      if (
        input.expiresInMinutes !== null &&
        (!Number.isFinite(input.expiresInMinutes) || input.expiresInMinutes <= 0)
      ) {
        return 'EXPIRY MUST BE A POSITIVE NUMBER OF MINUTES OR NEVER.'
      }
      if (
        input.scope.level !== 'GLOBAL' &&
        (!input.scope.region ||
          (input.scope.level === 'LOCALITY' && !input.scope.locality))
      ) {
        return 'A REGION IS REQUIRED FOR REGIONAL AND LOCALITY BROADCASTS.'
      }

      publishBroadcast({ ...input, source: 'AUTHORITY' })
      return null
    },
    [operatorAuthorized, publishBroadcast],
  )

  const handleSubmitSurvivorMessage = useCallback(
    (input: NewSurvivorMessage, alsoBroadcast: boolean): string | null => {
      const message = input.message.trim()
      if (!message) return 'MESSAGE TEXT IS REQUIRED.'
      if (message.length > 240) return 'MESSAGE EXCEEDS THE 240 CHARACTER LIMIT.'
      const locality = POPULATION_LOCALITY_DEMO_DATA.find(
        (entry) => entry.id === input.localityId,
      )
      if (!locality) return 'SELECT A VALID LOCALITY.'
      const normalizedInput = { ...input, locality: locality.locality, message }
      const signature = `${locality.id}|${input.category}|${message.toLocaleLowerCase()}`
      if (submittedSurvivorSignaturesRef.current.has(signature)) {
        return 'DUPLICATE MESSAGE — NOT SUBMITTED.'
      }
      const created = createSurvivorMessage(normalizedInput, survivorMessages)
      if (!created) return 'DUPLICATE MESSAGE — NOT SUBMITTED.'

      submittedSurvivorSignaturesRef.current.add(signature)
      setSurvivorMessages((previous) => [created, ...previous])
      if (alsoBroadcast) {
        const categoryBySurvivorType: Record<NewSurvivorMessage['category'], BroadcastCategory> = {
          MEDICAL: 'RESCUE',
          FOOD: 'SHELTER',
          WATER: 'SHELTER',
          EVACUATION: 'EVACUATION',
          INFORMATION: 'GENERAL',
          OTHER: 'GENERAL',
        }
        publishBroadcast({
          title: `SURVIVOR MESSAGE — ${created.category}`,
          message: created.message,
          severity:
            created.category === 'MEDICAL' || created.category === 'EVACUATION'
              ? 'WARNING'
              : 'INFO',
          category: categoryBySurvivorType[created.category],
          scope: {
            level: 'LOCALITY',
            region: locality.region,
            locality: created.locality,
          },
          source: 'SURVIVOR',
          dedupeKey: `survivor-broadcast-${created.id}`,
        })
      }
      return null
    },
    [publishBroadcast, survivorMessages],
  )

  const handleReportSurvivorMessage = useCallback((id: string) => {
    setSurvivorMessages((previous) =>
      previous.map((message) =>
        message.id === id && !message.reportedAt
          ? { ...message, reportedAt: new Date().toISOString() }
          : message,
      ),
    )
  }, [])

  const handleMarkBroadcastRead = useCallback((id: string) => {
    const readAt = new Date().toISOString()
    setBroadcasts((previous) =>
      previous.map((broadcast) =>
        broadcast.id === id && !broadcast.readAt && !broadcast.acknowledgedAt
          ? { ...broadcast, readAt }
          : broadcast,
      ),
    )
  }, [])

  const handleAcknowledgeBroadcast = useCallback((id: string) => {
    const acknowledgedAt = new Date().toISOString()
    setBroadcasts((previous) =>
      previous.map((broadcast) =>
        broadcast.id === id && !broadcast.acknowledgedAt
          ? { ...broadcast, readAt: broadcast.readAt ?? acknowledgedAt, acknowledgedAt }
          : broadcast,
      ),
    )
  }, [])

  const handleFocusThreat = useCallback(
    (node: ThreatNode) => {
      setSelectedMarker({
        id: node.id,
        type: 'threat',
        lat: node.lat,
        lng: node.lng,
        title: node.name,
        description: node.summary,
        status: node.verification === 'UNVERIFIED' ? 'UNVERIFIED' : node.severity,
        threatLevel: node.energySignature,
        region: node.region,
      })
      flyTo([node.lat, node.lng], node.isOrigin ? 6 : 12)
    },
    [flyTo],
  )

  const handleFocusShelter = useCallback(
    (shelter: ShelterSite) => {
      setSelectedMarker({
        id: shelter.id,
        type: 'shelter',
        lat: shelter.lat,
        lng: shelter.lng,
        title: shelter.name,
        description: `${shelter.locality} — CAPACITY AND FACILITIES SIMULATED`,
        status: `SIMULATED ${shelter.status}`,
        capacity: `${shelter.occupancy} OCCUPIED / ${shelter.totalCapacity} TOTAL · ${shelter.availableCapacity} AVAILABLE`,
        threatLevel: `${shelter.threatExposure}/100 SIMULATED`,
        region: shelter.region,
      })
      flyTo([shelter.lat, shelter.lng], 13)
    },
    [flyTo],
  )

  const handleFocusHero = useCallback(
    (hero: AvengerUnit) => {
      setSelectedMarker({
        id: hero.id,
        type: 'avengers',
        lat: hero.lat,
        lng: hero.lng,
        title: `${hero.codename} (${hero.callsign})`,
        description: hero.role,
        status: hero.status,
        region: hero.sector,
      })
      flyTo([hero.lat, hero.lng], 13)
    },
    [flyTo],
  )

  const handleFocusSos = useCallback(
    (sos: SosRequest) => {
      setSelectedSosId(sos.id)
      setSelectedMarker(
        sos.status === 'RESOLVED'
          ? null
          : {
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
            },
      )
      flyTo([sos.lat, sos.lng], 14)
    },
    [flyTo, rescueTeams],
  )

  const handleToggleDeploy = useCallback((id: string) => {
    setRoster((prev) =>
      prev.map((u) => {
        if (u.id !== id) return u
        const active = u.status === 'DEPLOYED' || u.status === 'INTERCEPTING'
        return { ...u, status: active ? 'STANDBY' : 'DEPLOYED' }
      }),
    )
  }, [])

  const handleCreateSos = useCallback(() => {
    if (!sosDraft.location) {
      setSosError('Choose a GPS or map location before submitting.')
      return
    }
    try {
      const request = createSosRequest({
        caller: sosDraft.caller,
        category: sosDraft.category,
        severity: sosDraft.severity,
        description: sosDraft.description,
        location: sosDraft.location,
      })
      setSosRequests((previous) => [request, ...previous])
      setSelectedSosId(request.id)
      setLayers((previous) => ({ ...previous, sos: true }))
      setSosDraft((previous) => ({ ...previous, caller: '', description: '' }))
      setSosError(null)
    } catch (error) {
      setSosError(error instanceof Error ? error.message : 'Unable to create the SOS request.')
    }
  }, [sosDraft])

  const handleSubmitReport = useCallback(
    (kind: 'UNVERIFIED' | 'VERIFIED', title: string, details: string) => {
      const origin = EVAC_ORIGINS.find((entry) => entry.id === originId) ?? EVAC_ORIGINS[0]
      const node: ThreatNode = {
        id: `inc-${Date.now()}`,
        name: title,
        region: 'London Sector',
        lat: origin.lat + (Math.random() - 0.5) * 0.025,
        lng: origin.lng + (Math.random() - 0.5) * 0.03,
        severity: kind === 'VERIFIED' ? 'HIGH' : 'ELEVATED',
        verification: kind,
        energySignature: kind === 'VERIFIED' ? 'Confirmed Report' : 'Unconfirmed Lead',
        threatIndex: kind === 'VERIFIED' ? 75 : 44,
        anomalyType: kind === 'VERIFIED' ? 'Verified Incident' : 'Unverified Sighting',
        summary: details,
        lastDetected: 'JUST NOW',
        assignedTeam: 'A.E.G.I.S. Field Unit',
        radiusMeters: 800,
      }
      setThreats((previous) => [node, ...previous])
      handleFocusThreat(node)
    },
    [handleFocusThreat, originId],
  )

  const handleCalculateRoute = useCallback(
    async (overrideOrigin?: RoutePoint, overrideDest?: RoutePoint) => {
      const origin =
        overrideOrigin ?? originOptions.find((o) => o.id === originId) ?? originOptions[0]
      const destination =
        overrideDest ??
        destinationOptions.find((d) => d.id === destShelterId) ??
        destinationOptions[0]
      if (!origin || !destination) return
      setRescueRouteRequestId(destination.kind === 'sos' ? destination.id : null)

      routeAbortRef.current?.abort()
      const controller = new AbortController()
      routeAbortRef.current = controller

      setRouteLoading(true)
      setRouteError(null)
      setRecalcNotice(null)

      try {
        const { rawRoutes } = await fetchRoadRoutes(origin, destination, controller.signal)
        if (controller.signal.aborted) return

        const evaluated = evaluateRoutesSafety(
          rawRoutes,
          destination,
          phaseIndex,
          doomIntensity,
          threats,
          ROAD_HAZARDS,
          shelters,
        )
        setRawRoadRoutes(rawRoutes)
        setCalculatedRoutes(evaluated)
        setActiveRouteEndpoints({ origin, destination })
        setSelectedRouteId(evaluated[0]?.id ?? null)
        setLayers((prev) => ({ ...prev, routes: true }))
        setFitRouteNonce((n) => n + 1)
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return
        setRawRoadRoutes([])
        setCalculatedRoutes([])
        setSelectedRouteId(null)
        setActiveRouteEndpoints(null)
        setRouteError(err instanceof Error ? err.message : 'Unable to calculate route.')
      } finally {
        if (!controller.signal.aborted) {
          setRouteLoading(false)
        }
      }
    },
    [
      originOptions,
      originId,
      destinationOptions,
      destShelterId,
      phaseIndex,
      doomIntensity,
      threats,
      shelters,
    ],
  )

  const handleSetShelterDestination = useCallback(
    (shelter: ShelterSite) => {
      const destination: RoutePoint = {
        id: shelter.id,
        name: shelter.name,
        lat: shelter.lat,
        lng: shelter.lng,
        kind: 'shelter',
      }
      const origin =
        shelterOrigin ?? originOptions.find((option) => option.id === originId) ?? originOptions[0]
      setDestShelterId(shelter.id)
      setCustomDest(null)
      setRouteError(null)
      setActivePanel('map')
      handleFocusShelter(shelter)
      if (origin) void handleCalculateRoute(origin, destination)
    },
    [shelterOrigin, originOptions, originId, handleFocusShelter, handleCalculateRoute],
  )

  const handleAssignShelterEvacuees = useCallback(
    (shelterId: string, count: number) => {
      try {
        const selectedShelter = shelters.find((shelter) => shelter.id === shelterId)
        if (!selectedShelter) throw new Error(`Unknown shelter: ${shelterId}`)
        const unreservedCapacity =
          selectedShelter.availableCapacity -
          getShelterReservedCapacity(evacuationOperations, shelterId)
        if (count > unreservedCapacity) {
          throw new Error(
            `Only ${Math.max(0, unreservedCapacity)} spaces remain after evacuation reservations.`,
          )
        }
        setShelters(assignEvacuees(shelters, shelterId, count))
        setShelterError(null)
      } catch (error) {
        setShelterError(error instanceof Error ? error.message : 'Unable to assign evacuees.')
      }
    },
    [shelters, evacuationOperations],
  )

  const handleResetShelterSimulation = useCallback(() => {
    setShelters(SHELTER_SITES)
    setEvacuationOperations([])
    setShelterError(null)
    setPopulationError(null)
  }, [])

  const handleClearRoute = useCallback(() => {
    routeAbortRef.current?.abort()
    setRouteLoading(false)
    setRouteError(null)
    setRecalcNotice(null)
    setRawRoadRoutes([])
    setCalculatedRoutes([])
    setSelectedRouteId(null)
    setActiveRouteEndpoints(null)
    setRescueRouteRequestId(null)
  }, [])

  const handleResetCommunicationsDemo = useCallback(() => {
    publishedCommunicationEventsRef.current.clear()
    submittedSurvivorSignaturesRef.current.clear()
    previousRoadPhaseRef.current = 0
    previousShelterStatusRef.current = new Map(
      SHELTER_SITES.map((shelter) => [shelter.id, shelter.status]),
    )
    previousSosStatusRef.current = new Map(
      INITIAL_SOS_REQUESTS.map((request) => [request.id, request.status]),
    )
    previousEvacuationStatusRef.current.clear()

    setBroadcasts([])
    setSurvivorMessages([])
    setOperatorAuthorized(false)
    setSimPlaying(false)
    transitionToPhase(0)
    clearCriticalBroadcastNotice()
    handleClearRoute()
    setThreats(THREAT_NODES)
    setShelters(SHELTER_SITES)
    setEvacuationOperations([])
    setSosRequests(INITIAL_SOS_REQUESTS)
    setRescueTeams(INITIAL_RESCUE_TEAMS)
    setSelectedSosId(null)
    setSelectedMarker(null)
    setSosError(null)
    setShelterError(null)
    setPopulationError(null)
    setSosDraft(EMPTY_SOS_DRAFT)
    setSosDropMode(false)
  }, [clearCriticalBroadcastNotice, handleClearRoute, transitionToPhase])

  const handleRunCommunicationsDemo = useCallback(() => {
    handleResetCommunicationsDemo()

    const newPanvelShelter = SHELTER_SITES.find((shelter) => shelter.id === 'panvel-new-01')
    if (!newPanvelShelter) {
      throw new Error('The New Panvel simulated shelter is missing from the demo dataset.')
    }

    const targetOccupancy = Math.ceil(newPanvelShelter.totalCapacity * 0.8)
    const addedEvacuees = targetOccupancy - newPanvelShelter.occupancy
    setShelters(assignEvacuees(SHELTER_SITES, newPanvelShelter.id, addedEvacuees))
    transitionToPhase(1)

    const locality = populationLocalities.find((entry) => entry.id === 'new-panvel')
    if (!locality) {
      throw new Error('New Panvel is missing from the simulated locality dataset.')
    }
    const survivorMessage = createSurvivorMessage(
      {
        localityId: locality.id,
        locality: locality.locality,
        category: 'MEDICAL',
        message:
          'SIMULATED MEDICAL HELP REQUESTED NEAR NEW PANVEL. PLEASE CONFIRM THE NEAREST AID POINT.',
      },
      [],
    )
    if (!survivorMessage) {
      throw new Error('Unable to create the deterministic survivor demo message.')
    }
    submittedSurvivorSignaturesRef.current.add(
      `${locality.id}|MEDICAL|${survivorMessage.message.toLocaleLowerCase()}`,
    )
    setSurvivorMessages([survivorMessage])
    publishBroadcast({
      title: 'SURVIVOR MEDICAL REQUEST — NEW PANVEL',
      message: survivorMessage.message,
      severity: 'WARNING',
      category: 'RESCUE',
      scope: { level: 'LOCALITY', region: locality.region, locality: locality.locality },
      source: 'SURVIVOR',
      dedupeKey: `survivor-broadcast-${survivorMessage.id}`,
    })

    const request = createSosRequest({
      caller: 'SIMULATED MEDICAL REPORT — NEW PANVEL',
      category: 'MEDICAL',
      severity: 'HIGH',
      description: 'SIMULATED DEMO SOS REQUEST; LOCALITY IS APPROXIMATE.',
      location: {
        lat: locality.lat,
        lng: locality.lng,
        source: 'DEMO',
        label: `${locality.locality} (APPROXIMATE)`,
      },
    })
    setSosRequests((previous) => [request, ...previous])
    setSelectedSosId(request.id)
    setLayers((previous) => ({ ...previous, sos: true }))
    setActivePanel('broadcasts')
  }, [
    handleResetCommunicationsDemo,
    populationLocalities,
    publishBroadcast,
    transitionToPhase,
  ])

  const handleCreatePopulationOperation = useCallback(
    (localityId: string, destinationShelterId: string, targetEvacuees: number) => {
      try {
        const locality = populationLocalities.find((entry) => entry.id === localityId)
        if (!locality) throw new Error(`Unknown population locality: ${localityId}`)
        const operation = createEvacuationOperation({
          locality,
          shelters,
          operations: evacuationOperations,
          threats,
          phaseIndex,
          doomIntensity,
          destinationShelterId,
          targetEvacuees,
        })
        setEvacuationOperations((previous) => [operation, ...previous])
        setSelectedPopulationId(localityId)
        setPopulationError(null)
        return operation.id
      } catch (error) {
        setPopulationError(
          error instanceof Error ? error.message : 'Unable to create simulated evacuation operation.',
        )
        return null
      }
    },
    [populationLocalities, shelters, evacuationOperations, threats, phaseIndex, doomIntensity],
  )

  const handleStartPopulationOperation = useCallback(
    (operationId: string) => {
      try {
        setEvacuationOperations(
          startEvacuationOperation(
            evacuationOperations,
            operationId,
            shelters,
            threats,
            phaseIndex,
            doomIntensity,
          ),
        )
        setPopulationError(null)
      } catch (error) {
        setPopulationError(
          error instanceof Error ? error.message : 'Unable to start simulated evacuation.',
        )
      }
    },
    [evacuationOperations, shelters, threats, phaseIndex, doomIntensity],
  )

  const handlePausePopulationOperation = useCallback(
    (operationId: string) => {
      try {
        setEvacuationOperations(pauseEvacuationOperation(evacuationOperations, operationId))
        setPopulationError(null)
      } catch (error) {
        setPopulationError(
          error instanceof Error ? error.message : 'Unable to pause simulated evacuation.',
        )
      }
    },
    [evacuationOperations],
  )

  const handleProcessPopulationArrivals = useCallback(
    (operationId: string) => {
      try {
        const result = processEvacuationArrivals(
          evacuationOperations,
          shelters,
          operationId,
          threats,
          phaseIndex,
          doomIntensity,
        )
        setEvacuationOperations(result.operations)
        setShelters(result.shelters)
        setPopulationError(null)
      } catch (error) {
        setPopulationError(
          error instanceof Error ? error.message : 'Unable to process simulated arrivals.',
        )
      }
    },
    [evacuationOperations, shelters, threats, phaseIndex, doomIntensity],
  )

  const handleCompletePopulationOperation = useCallback(
    (operationId: string) => {
      try {
        setEvacuationOperations(
          completeEvacuationOperation(evacuationOperations, operationId),
        )
        setPopulationError(null)
      } catch (error) {
        setPopulationError(
          error instanceof Error ? error.message : 'Unable to complete simulated evacuation.',
        )
      }
    },
    [evacuationOperations],
  )

  const handleReassignPopulationDestination = useCallback(
    (operationId: string, shelterId: string) => {
      try {
        setEvacuationOperations(
          reassignEvacuationDestination(
            evacuationOperations,
            operationId,
            shelterId,
            shelters,
            threats,
            phaseIndex,
            doomIntensity,
          ),
        )
        setPopulationError(null)
      } catch (error) {
        setPopulationError(
          error instanceof Error ? error.message : 'Unable to reassign evacuation destination.',
        )
      }
    },
    [evacuationOperations, shelters, threats, phaseIndex, doomIntensity],
  )

  const handleRunPopulationDemo = useCallback(() => {
    try {
      if (activeRouteEndpoints?.origin.kind === 'population') handleClearRoute()
      const demoPhase = DOOM_PHASES[POPULATION_DEMO_PHASE_INDEX]
      const demoLocalities = calculatePopulationLocalities(
        SHELTER_SITES,
        threats,
        POPULATION_DEMO_PHASE_INDEX,
        demoPhase.intensity,
        [],
      )
      const locality = demoLocalities.find((entry) => entry.id === 'new-panvel')
      if (!locality || locality.peopleRequiringEvacuation < 1) {
        throw new Error('The New Panvel demo threat produced no evacuation requirement.')
      }
      const targetEvacuees = Math.min(
        POPULATION_DEMO_TARGET,
        locality.peopleRequiringEvacuation,
      )
      const recommendations = getEvacuationShelterRecommendations(
        locality,
        SHELTER_SITES,
        [],
        threats,
        ROAD_HAZARDS,
        POPULATION_DEMO_PHASE_INDEX,
        demoPhase.intensity,
        targetEvacuees,
      )
      const destination = recommendations[0]?.shelter
      if (!destination) {
        throw new Error('No safe simulated shelter has enough unreserved capacity for the demo.')
      }
      const operation = createEvacuationOperation({
        locality,
        shelters: SHELTER_SITES,
        operations: [],
        threats,
        phaseIndex: POPULATION_DEMO_PHASE_INDEX,
        doomIntensity: demoPhase.intensity,
        destinationShelterId: destination.id,
        targetEvacuees,
      })

      setSimPlaying(false)
      transitionToPhase(POPULATION_DEMO_PHASE_INDEX)
      setShelters(SHELTER_SITES)
      setEvacuationOperations([operation])
      setSelectedPopulationId(locality.id)
      setPopulationError(null)
      setShelterError(null)
      setLayers((previous) => ({
        ...previous,
        population: true,
        threats: true,
        unverified: true,
        safeZones: true,
        shelters: true,
      }))
      setViewportTarget({
        center: [locality.lat, locality.lng],
        zoom: 13,
        animate: true,
        nonce: Date.now(),
      })
      setSelectedMarker(null)
      setActivePanel('population')
      return operation.id
    } catch (error) {
      setPopulationError(
        error instanceof Error ? error.message : 'Unable to start New Panvel population demo.',
      )
      return null
    }
  }, [threats, activeRouteEndpoints, handleClearRoute, transitionToPhase])

  const handleResetPopulationDemo = useCallback(() => {
    if (activeRouteEndpoints?.origin.kind === 'population') handleClearRoute()
    setSimPlaying(false)
    transitionToPhase(0)
    setShelters(SHELTER_SITES)
    setEvacuationOperations([])
    setSelectedPopulationId('new-panvel')
    setPopulationError(null)
    setShelterError(null)
  }, [activeRouteEndpoints, handleClearRoute, transitionToPhase])

  const handleSelectPopulationLocality = useCallback((localityId: string) => {
    setSelectedPopulationId(localityId)
    setActivePanel('population')
  }, [])

  const handleLocatePopulationLocality = useCallback((locality: PopulationLocalityStats) => {
    setSelectedPopulationId(locality.id)
    setLayers((previous) => ({ ...previous, population: true }))
    setActivePanel('map')
    setViewportTarget({
      center: [locality.lat, locality.lng],
      zoom: 13,
      animate: true,
      nonce: Date.now(),
    })
  }, [])

  const handleViewPopulationOperationRoute = useCallback(
    (operation: EvacuationOperation) => {
      const locality = populationLocalities.find((entry) => entry.id === operation.localityId)
      const shelter = shelters.find((entry) => entry.id === operation.destinationShelterId)
      if (!locality || !shelter) {
        setPopulationError('The operation locality or destination shelter is unavailable.')
        return
      }
      const origin: RoutePoint = {
        id: `population-${locality.id}`,
        name: `${locality.locality} (SIMULATED EVACUATION ORIGIN)`,
        lat: locality.lat,
        lng: locality.lng,
        kind: 'population',
      }
      const destination: RoutePoint = {
        id: shelter.id,
        name: shelter.name,
        lat: shelter.lat,
        lng: shelter.lng,
        kind: 'shelter',
      }
      setPopulationError(null)
      setLayers((previous) => ({ ...previous, routes: true, population: true }))
      setActivePanel('map')
      handleFocusShelter(shelter)
      void handleCalculateRoute(origin, destination)
    },
    [populationLocalities, shelters, handleFocusShelter, handleCalculateRoute],
  )

  const handleMapClickForOrigin = useCallback(
    (lat: number, lng: number) => {
      const picked: RoutePoint = {
        id: 'custom-map',
        name: `Map Pin (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
        lat,
        lng,
        kind: 'custom',
      }
      setCustomOrigin(picked)
      setOriginId(picked.id)
      setOriginPickMode(false)
      setActivePanel('evacuation')
      handleCalculateRoute(picked)
    },
    [handleCalculateRoute],
  )

  const handleMapClickForDest = useCallback(
    (lat: number, lng: number) => {
      const picked: RoutePoint = {
        id: 'custom-dest',
        name: `Dest Pin (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
        lat,
        lng,
        kind: 'custom',
      }
      setCustomDest(picked)
      setDestShelterId(picked.id)
      setDestPickMode(false)
      setActivePanel('evacuation')
      handleCalculateRoute(undefined, picked)
    },
    [handleCalculateRoute],
  )

  const handleSelectCatalogOrigin = useCallback(
    (loc: CatalogLocation) => {
      if (!allPanvelLocations.some((p) => p.id === loc.id)) {
        setExtraCatalogLocations((prev) => [...prev, loc])
      }
      setOriginId(loc.id)
      setRouteError(null)
      flyTo([loc.lat, loc.lng], 15)
    },
    [allPanvelLocations, flyTo],
  )

  const handleSelectCatalogDest = useCallback(
    (loc: CatalogLocation) => {
      if (!allPanvelLocations.some((p) => p.id === loc.id)) {
        setExtraCatalogLocations((prev) => [...prev, loc])
      }
      setDestShelterId(loc.id)
      setRouteError(null)
      flyTo([loc.lat, loc.lng], 15)
      setSelectedMarker({
        id: loc.id,
        type:
          loc.category === 'SHELTERS'
            ? 'shelter'
            : loc.category === 'SAFE ZONES'
              ? 'safe_zone'
              : 'catalog',
        lat: loc.lat,
        lng: loc.lng,
        title: loc.name,
        description: `${loc.address} [${loc.isSimulated ? 'SIMULATED' : 'REAL LOCATION'}]`,
        status: loc.isSimulated
          ? `SIMULATED ${loc.category}`
          : `${loc.category} · NOT A VERIFIED SHELTER`,
        region: loc.locality,
      })
    },
    [allPanvelLocations, flyTo],
  )

  const handleMapClickForSos = useCallback(
    (lat: number, lng: number) => {
      setSosDraft((draft) => ({
        ...draft,
        location: { lat, lng, source: 'MAP', label: 'MAP-PICKED LOCATION' },
      }))
      setSosError(null)
      setSosDropMode(false)
      setActivePanel('sos')
    },
    [],
  )

  const handlePickSosLocation = useCallback(() => {
    setSosError(null)
    setSosDropMode(true)
    setActivePanel('map')
  }, [])

  const handleAdvanceSosStatus = useCallback(
    (id: string, status: SosStatus) => {
      const request = sosRequests.find((entry) => entry.id === id)
      if (!request) {
        setSosError(`Unknown SOS request: ${id}`)
        return
      }
      try {
        const updated = advanceSosRequest(request, status)
        setSosRequests((previous) =>
          previous.map((entry) => (entry.id === id ? updated : entry)),
        )
        if (status === 'RESOLVED') {
          setRescueTeams((previous) => releaseRescueTeam(previous, id))
          setSelectedMarker((previous) => (previous?.id === id ? null : previous))
          if (rescueRouteRequestId === id) handleClearRoute()
        } else {
          setSelectedMarker((previous) =>
            previous?.id === id ? { ...previous, status: updated.status } : previous,
          )
        }
        setSosError(null)
      } catch (error) {
        setSosError(error instanceof Error ? error.message : 'Unable to update SOS lifecycle.')
      }
    },
    [sosRequests, rescueRouteRequestId, handleClearRoute],
  )

  const handleDispatchSos = useCallback(
    (requestId: string, teamId: string) => {
      try {
        const dispatched = dispatchRescueTeam(sosRequests, rescueTeams, requestId, teamId)
        const request = dispatched.requests.find((entry) => entry.id === requestId)
        const team = dispatched.teams.find((entry) => entry.id === teamId)
        if (!request || !team) throw new Error('Dispatched SOS or team record could not be located.')

        setSosRequests(dispatched.requests)
        setRescueTeams(dispatched.teams)
        setSosError(null)
        setLayers((previous) => ({ ...previous, sos: true }))
        setActivePanel('map')
        handleFocusSos(request)

        const origin: RoutePoint = {
          id: team.id,
          name: `${team.name} (SIMULATED)`,
          lat: team.lat,
          lng: team.lng,
          kind: 'rescue_team',
        }
        const destination: RoutePoint = {
          id: request.id,
          name: request.caller,
          lat: request.lat,
          lng: request.lng,
          kind: 'sos',
        }
        void handleCalculateRoute(origin, destination)
      } catch (error) {
        setSosError(error instanceof Error ? error.message : 'Unable to dispatch simulated rescue team.')
      }
    },
    [sosRequests, rescueTeams, handleFocusSos, handleCalculateRoute],
  )

  const handleRecalculateRescueRoute = useCallback(
    (request: SosRequest) => {
      const team = rescueTeams.find((entry) => entry.id === request.assignedTeamId)
      if (!team) {
        setSosError('Assigned simulated rescue team is unavailable; route cannot be recalculated.')
        return
      }
      const origin: RoutePoint = {
        id: team.id,
        name: `${team.name} (SIMULATED)`,
        lat: team.lat,
        lng: team.lng,
        kind: 'rescue_team',
      }
      const destination: RoutePoint = {
        id: request.id,
        name: request.caller,
        lat: request.lat,
        lng: request.lng,
        kind: 'sos',
      }
      setSosError(null)
      void handleCalculateRoute(origin, destination)
    },
    [rescueTeams, handleCalculateRoute],
  )

  const handleRunPillaiDemo = useCallback(() => {
    try {
      const request = createSosRequest({
        caller: 'SIMULATED CIVILIAN — PILLAI COLLEGE',
        category: 'MEDICAL',
        severity: 'CRITICAL',
        description: 'CRITICAL medical assistance requested near Pillai College. Reproducible simulated demo scenario.',
        location: {
          lat: PILLAI_DEMO_COORDINATES[0],
          lng: PILLAI_DEMO_COORDINATES[1],
          source: 'DEMO',
          label: 'PILLAI COLLEGE / SECTOR 16',
        },
      })
      if (rescueRouteRequestId !== null) handleClearRoute()
      setSosRequests([request, ...INITIAL_SOS_REQUESTS])
      setRescueTeams(INITIAL_RESCUE_TEAMS)
      setSelectedSosId(request.id)
      setSelectedMarker(null)
      setSosDraft(EMPTY_SOS_DRAFT)
      setSosError(null)
      setSosDropMode(false)
      setLayers((previous) => ({ ...previous, sos: true }))
      setViewportTarget({
        center: PILLAI_DEMO_COORDINATES,
        zoom: 14,
        animate: true,
        nonce: Date.now(),
      })
    } catch (error) {
      setSosError(error instanceof Error ? error.message : 'Unable to start the Pillai demo scenario.')
    }
  }, [rescueRouteRequestId, handleClearRoute])

  const handleResetSosDemo = useCallback(() => {
    if (rescueRouteRequestId !== null) handleClearRoute()
    setSosRequests(INITIAL_SOS_REQUESTS)
    setRescueTeams(INITIAL_RESCUE_TEAMS)
    setSelectedSosId(null)
    setSosDraft(EMPTY_SOS_DRAFT)
    setSosError(null)
    setSosDropMode(false)
    setSelectedMarker((previous) => (previous?.type === 'sos' ? null : previous))
  }, [rescueRouteRequestId, handleClearRoute])

  const handleMarkerAction = useCallback((marker: MarkerRecord) => {
    if (marker.type === 'user_location') {
      setOriginId('user-gps')
      setActivePanel('evacuation')
    } else if (marker.type === 'shelter') {
      setDestShelterId(marker.id)
      setActivePanel('evacuation')
    } else if (
      marker.type === 'safe_zone' ||
      marker.type === 'road' ||
      marker.type === 'catalog'
    ) {
      setActivePanel('evacuation')
    } else if (marker.type === 'threat') {
      setActivePanel('briefing')
    } else if (marker.type === 'avengers') {
      setActivePanel('avengers')
    } else if (marker.type === 'sos') {
      setSelectedSosId(marker.id)
      setActivePanel('sos')
    }
  }, [])

  const handleCommand = useCallback(
    (cmd: string) => {
      if (cmd === 'help') {
        return 'Commands: scan latveria | london | nyc | status | doom | reset | dossiers | avengers | sos'
      }
      if (cmd.includes('latveria') || cmd.includes('scan')) {
        handleSelectPreset('latveria')
        return 'Centered on Doomstadt Citadel (46.8N, 21.4E).'
      }
      if (cmd.includes('london')) {
        handleSelectPreset('london')
        return 'Centered on London Emergency Sector.'
      }
      if (cmd.includes('nyc') || cmd.includes('new york')) {
        handleSelectPreset('nyc')
        return 'Centered on Avengers Tower, NYC.'
      }
      if (cmd === 'status') {
        const active = roster.filter((u) => u.status === 'DEPLOYED' || u.status === 'INTERCEPTING').length
        return `Grid: ${phase.gridIntegrity}% | Rift: ${phase.riftEnergy}% | Heroes Active: ${active}/${roster.length}`
      }
      if (cmd === 'doom' || cmd.includes('simulate')) {
        transitionToPhase(0)
        setSimPlaying(true)
        setActivePanel('briefing')
        return 'Initiating Project DOOM 5-phase escalation.'
      }
      if (cmd === 'reset' || cmd === 'restore') {
        setSimPlaying(false)
        transitionToPhase(0)
        return 'Stark Defense Grid restored.'
      }
      if (cmd.includes('dossier')) {
        setActivePanel('intel')
        return 'Opening Threat Intelligence dossiers.'
      }
      if (cmd.includes('avenger')) {
        setActivePanel('avengers')
        return 'Opening Avengers roster.'
      }
      if (cmd.includes('sos')) {
        setActivePanel('sos')
        return 'Opening Report / SOS panel.'
      }
      return `Logged "${cmd}". Try "help".`
    },
    [handleSelectPreset, phase.gridIntegrity, phase.riftEnergy, roster, transitionToPhase],
  )

  const activeRescueRoute =
    selectedSosId === rescueRouteRequestId &&
    activeRouteEndpoints?.destination.id === selectedSosId
      ? calculatedRoutes.find((route) => route.id === selectedRouteId) ??
        calculatedRoutes[0] ??
        null
      : null
  const rescueCoordination: RescueCoordinationModuleProps = {
    requests: sosRequests,
    teams: rescueTeams,
    selectedRequestId: selectedSosId,
    draft: sosDraft,
    error: sosError,
    locating,
    phaseIndex,
    doomIntensity,
    threats,
    roads: ROAD_HAZARDS,
    route: activeRescueRoute,
    routeLoading: selectedSosId === rescueRouteRequestId && routeLoading,
    routeError: selectedSosId === rescueRouteRequestId ? routeError : null,
    recalcNotice: selectedSosId === rescueRouteRequestId ? recalcNotice : null,
    onChangeDraft: setSosDraft,
    onUseCurrentLocation: handleUseSosLocation,
    onPickMapLocation: handlePickSosLocation,
    onCreateRequest: handleCreateSos,
    onRunDemo: handleRunPillaiDemo,
    onResetDemo: handleResetSosDemo,
    onSelectRequest: setSelectedSosId,
    onFocusRequest: (request) => {
      handleFocusSos(request)
      setActivePanel('map')
    },
    onAdvanceRequest: handleAdvanceSosStatus,
    onDispatchTeam: handleDispatchSos,
    onRecalculateRoute: handleRecalculateRescueRoute,
  }
  const populationCoordination: PopulationIntelligenceModuleProps = {
    localities: populationLocalities,
    operations: evacuationOperations,
    shelters,
    threats,
    roads: ROAD_HAZARDS,
    phaseIndex,
    doomIntensity,
    selectedLocalityId: selectedPopulationId,
    error: populationError,
    onSelectLocality: setSelectedPopulationId,
    onCreateOperation: handleCreatePopulationOperation,
    onStartOperation: handleStartPopulationOperation,
    onPauseOperation: handlePausePopulationOperation,
    onProcessArrivals: handleProcessPopulationArrivals,
    onCompleteOperation: handleCompletePopulationOperation,
    onReassignDestination: handleReassignPopulationDestination,
    onRunDemoScenario: handleRunPopulationDemo,
    onResetDemo: handleResetPopulationDemo,
    onLocateLocality: handleLocatePopulationLocality,
    onViewOperationRoute: handleViewPopulationOperationRoute,
  }

  return (
    <div
      data-theme={isDoom ? 'doom' : 'stark'}
      className="retro-backdrop w-full flex flex-col items-center justify-between gap-2 overflow-x-hidden"
    >
      {/* Boot & Optional Welcome */}
      {!booted && (
        <BootSequence
          mapReady={mapReady}
          mapError={mapInitializationError}
          onComplete={handleBootComplete}
          onRetry={handleRetryMapInitialization}
        />
      )}
      {booted && showWelcome && <WelcomeModal onClose={() => setShowWelcome(false)} />}

      {/* Main Retro Blue Console Frame */}
      <ConsoleFrame
        doom={isDoom}
        phaseIndex={phaseIndex}
        criticalBroadcastNotice={criticalBroadcastNotice}
        navOpen={navOpen}
        onToggleNav={() => setNavOpen((v) => !v)}
        onOpenInfo={() => setActivePanel((p) => (p === 'settings' ? 'map' : 'settings'))}
        leftBezel={
          <CategoryFilters filters={categoryFilters} onToggle={handleToggleCategory} />
        }
        leftDrawer={
          <NavigationMenu
            open={navOpen}
            activePanel={activePanel}
            onSelect={handleNavSelect}
            onClose={() => setNavOpen(false)}
          />
        }
        bottomBezel={
          <>
            <ActivityTicker messages={dynamicTicker} doom={isDoom} />
            <SoundToggle
              onSoundChange={setSoundEnabled}
              onWarningPlayerReady={registerWarningSoundPlayer}
            />
          </>
        }
        threatWarning={threatWarning}
      >
        {/* Main Screen Container: Leaflet map stays mounted underneath when viewing in-screen pages so state is preserved */}
        <div className="relative z-0 flex-1 min-h-[54dvh] sm:min-h-[58dvh] lg:min-h-0 w-full isolate">
          <div
            className={`absolute inset-0 ${
              activePanel === 'map'
                ? 'opacity-100 pointer-events-auto z-0'
                : 'opacity-100 pointer-events-none z-0'
            }`}
            aria-hidden={activePanel !== 'map'}
          >
            <TacticalMap
              key={mapMountKey}
              onMapReady={handleMapReady}
              onMapInitError={handleMapInitializationError}
              threats={threats}
              shelters={shelters}
              safeZones={SAFE_ZONES}
              roads={ROAD_HAZARDS}
              avengers={roster}
              sosReports={sosRequests}
              rescueTeams={rescueTeams}
              populationLocalities={populationLocalities}
              selectedPopulationId={selectedPopulationId}
              onSelectPopulationLocality={handleSelectPopulationLocality}
              activeRoutes={activeRoutes}
              calculatedRoutes={calculatedRoutes}
              selectedRouteId={selectedRouteId}
              routeOrigin={activeRouteEndpoints?.origin ?? null}
              routeDestination={activeRouteEndpoints?.destination ?? null}
              fitRouteNonce={fitRouteNonce}
              onSelectRoute={setSelectedRouteId}
              layers={layers}
              phaseIndex={phaseIndex}
              doomIntensity={doomIntensity}
              viewportTarget={viewportTarget}
              globalViewNonce={globalViewNonce}
              userLocation={userLocation}
              zoomCommand={zoomCommand}
              sosDropMode={sosDropMode}
              originPickMode={originPickMode}
              destPickMode={destPickMode}
              panvelLocations={allPanvelLocations}
              onMapClickForSos={handleMapClickForSos}
              onMapClickForOrigin={handleMapClickForOrigin}
              onMapClickForDest={handleMapClickForDest}
              onSelectMarker={setSelectedMarker}
              onViewportChange={setMapViewport}
              selectedId={selectedMarker?.id ?? null}
            />

            {mapInitializationError && (
              <div
                role="alert"
                className="absolute inset-0 z-30 flex items-center justify-center bg-[#070c22]/95 p-4"
              >
                <div className="w-full max-w-md border-2 border-[#d33a3a] bg-[#0b1230] p-4 text-center shadow-[4px_4px_0_#060a1c]">
                  <p className="font-pixel text-[9px] text-[#ff6b6b]">
                    TACTICAL MAP INITIALIZATION FAILED
                  </p>
                  <p className="mt-2 break-words font-retro text-lg text-white">
                    {mapInitializationError}
                  </p>
                  <button
                    type="button"
                    onClick={handleRetryMapInitialization}
                    className="mt-3 border-2 border-[#3f8fc4] bg-[#0b1230] px-3 py-1 font-pixel text-[8px] text-[#ffe3b0] hover:border-[#ffe3b0]"
                  >
                    [RETRY MAP ENGINE]
                  </button>
                </div>
              </div>
            )}

            {/* Sector Quick-Status Pill */}
            <div className="hidden md:flex absolute top-3 right-3 z-20 items-center gap-2 px-2.5 py-1 bg-[#0b1230] border-2 border-[#17234a] shadow-[3px_3px_0_#060a1c]">
              <ShieldAlert className={`w-3.5 h-3.5 ${isDoom ? 'text-[#5fe09b]' : 'text-[#f08a1c]'}`} />
              <span className="font-pixel text-[8px] text-[#ffe3b0] uppercase">
                {phase.code}: {phase.threatLevel}
              </span>
            </div>

            {/* Selected Marker Popup (shifted left of radar on md+) */}
            {selectedMarker && (
              <div className="absolute left-2 right-2 md:left-auto md:right-32 lg:right-36 bottom-2 sm:bottom-3 z-30 flex justify-center md:justify-end pointer-events-none">
                <div className="pointer-events-auto max-w-full">
                  <MarkerPopup
                    marker={selectedMarker}
                    onClose={() => setSelectedMarker(null)}
                    onAction={handleMarkerAction}
                    route={
                      activeRouteEndpoints?.destination.id === selectedMarker.id
                        ? calculatedRoutes.find((route) => route.id === selectedRouteId) ??
                          calculatedRoutes[0] ??
                          null
                        : null
                    }
                  />
                </div>
              </div>
            )}

            {routeError && activePanel === 'map' && (
              <div
                role="alert"
                className="absolute top-16 md:top-12 left-1/2 -translate-x-1/2 z-30 px-3 py-1.5 bg-[#5c1818] border-3 border-[#ffe3b0] shadow-[3px_3px_0_#060a1c] font-retro text-base text-white max-w-[90%] text-center"
              >
                ROUTE ERROR: {routeError}
              </div>
            )}

            {/* Geolocation Error Banner */}
            {geoError && (
              <div
                role="alert"
                className="absolute top-16 md:top-12 left-1/2 -translate-x-1/2 z-30 px-3 py-1.5 bg-[#5c1818] border-3 border-[#ffe3b0] shadow-[3px_3px_0_#060a1c] font-retro text-base text-white max-w-[90%] text-center"
              >
                {geoError}
              </div>
            )}

            {/* Integrated Tactical Radar (Bottom-Right INSIDE Map Frame) */}
            <div className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 z-20">
              <TacticalRadar
                viewport={mapViewport}
                markers={radarMarkers}
                doom={isDoom}
                locating={locating}
                onNavigate={(lat, lng, animate) =>
                  setViewportTarget({ center: [lat, lng], animate, nonce: Date.now() })
                }
                onZoomDelta={(delta) => setZoomCommand({ delta, nonce: Date.now() })}
                onGlobalView={handleGlobalView}
                onMyLocation={handleMyLocation}
              />
            </div>
          </div>

          {/* In-Screen Pages (replaces map viewport inside console screen) */}
          {activePanel !== 'map' && (
            <InScreenPage
              panel={activePanel}
              onBackToMap={() => setActivePanel('map')}
              threats={threats}
              shelters={shelters}
              shelterOrigin={shelterOrigin}
              userLocationAvailable={userLocation !== null}
              roads={ROAD_HAZARDS}
              doomIntensity={doomIntensity}
              onFindNearbyShelters={handleMyLocation}
              onSetShelterDestination={handleSetShelterDestination}
              onAssignShelterEvacuees={handleAssignShelterEvacuees}
              onResetShelterSimulation={handleResetShelterSimulation}
              shelterError={shelterError}
              roster={roster}
              sosReports={sosRequests}
              broadcasts={broadcasts}
              survivorMessages={survivorMessages}
              operatorAuthorized={operatorAuthorized}
              onSetOperatorAuthorized={setOperatorAuthorized}
              onCreateBroadcast={handleCreateAuthorityBroadcast}
              onSubmitSurvivorMessage={handleSubmitSurvivorMessage}
              onReportSurvivorMessage={handleReportSurvivorMessage}
              onMarkBroadcastRead={handleMarkBroadcastRead}
              onAcknowledgeBroadcast={handleAcknowledgeBroadcast}
              onRunCommunicationsDemo={handleRunCommunicationsDemo}
              onResetCommunicationsDemo={handleResetCommunicationsDemo}
              rescueCoordination={rescueCoordination}
              populationCoordination={populationCoordination}
              originId={originId}
              destShelterId={destShelterId}
              originOptions={originOptions}
              destinationOptions={destinationOptions}
              panvelLocations={allPanvelLocations}
              onChangeOrigin={(id) => {
                setOriginId(id)
                setRouteError(null)
              }}
              onChangeDest={(id) => {
                setDestShelterId(id)
                setRouteError(null)
              }}
              onPickOriginOnMap={() => {
                setDestPickMode(false)
                setOriginPickMode(true)
                setActivePanel('map')
              }}
              onPickDestOnMap={() => {
                setOriginPickMode(false)
                setDestPickMode(true)
                setActivePanel('map')
              }}
              onSelectCatalogOrigin={handleSelectCatalogOrigin}
              onSelectCatalogDest={handleSelectCatalogDest}
              onFocusPanvelRegion={() => {
                handleSelectPreset('panvel')
                setActivePanel('map')
              }}
              onCalculateRoute={() => handleCalculateRoute()}
              onClearRoute={handleClearRoute}
              onViewRouteOnMap={() => {
                setActivePanel('map')
                setFitRouteNonce((n) => n + 1)
              }}
              onSelectRoute={(id) => {
                setSelectedRouteId(id)
                setFitRouteNonce((n) => n + 1)
              }}
              calculatedRoutes={calculatedRoutes}
              selectedRouteId={selectedRouteId}
              routeLoading={routeLoading}
              routeError={routeError}
              recalcNotice={recalcNotice}
              activeOrigin={activeRouteEndpoints?.origin ?? null}
              activeDestination={activeRouteEndpoints?.destination ?? null}
              activeRoutes={activeRoutes}
              phaseIndex={phaseIndex}
              simPlaying={simPlaying}
              onChangePhase={(idx) => {
                setSimPlaying(false)
                transitionToPhase(idx)
              }}
              onTogglePlay={() => {
                if (phaseIndex === DOOM_PHASES.length - 1 && !simPlaying) {
                  transitionToPhase(0)
                  setSimPlaying(true)
                } else {
                  setSimPlaying((p) => !p)
                }
              }}
              onResetSim={() => {
                setSimPlaying(false)
                transitionToPhase(0)
              }}
              onSubmitReport={handleSubmitReport}
              onToggleDeploy={handleToggleDeploy}
              onFocusThreat={handleFocusThreat}
              onFocusShelter={handleFocusShelter}
              onFocusHero={handleFocusHero}
              onFocusSos={handleFocusSos}
              onFocusSafeZone={(lat, lng) => flyTo([lat, lng], 14)}
              onCommand={handleCommand}
              layers={layers}
              onToggleLayer={handleToggleLayer}
              onSelectPreset={handleSelectPreset}
              onZoomIn={() => setZoomCommand({ delta: 1, nonce: Date.now() })}
              onZoomOut={() => setZoomCommand({ delta: -1, nonce: Date.now() })}
              onOpenWelcome={() => setShowWelcome(true)}
              onReplayBoot={() => setBooted(false)}
            />
          )}
        </div>
      </ConsoleFrame>

      {/* Overlapping Bottom Action Row: Sprite + Threat Briefing + Evac Guide */}
      <div className="relative z-30 w-full max-w-[1440px] -mt-1 md:-mt-3 lg:-mt-4 flex items-end justify-between gap-2 px-0.5 sm:px-2">
        <div className="flex items-end gap-2 sm:gap-3 flex-1 md:flex-none">
          <div className="hidden lg:block -mb-1 shrink-0">
            <CharacterSprite />
          </div>
          <button
            onClick={() => setActivePanel((p) => (p === 'briefing' ? 'map' : 'briefing'))}
            className="pixel-btn-orange px-3 sm:px-4 lg:px-5 py-2 sm:py-2.5 lg:py-3 min-h-[42px] font-pixel action-btn-text uppercase tracking-wider cursor-pointer text-center touch-manipulation flex-1 md:flex-none"
          >
            Threat Briefing
          </button>
        </div>

        <div className="flex items-end flex-1 md:flex-none justify-end">
          <button
            onClick={() => setActivePanel((p) => (p === 'evacuation' ? 'map' : 'evacuation'))}
            className="pixel-btn-cream px-3 sm:px-4 lg:px-5 py-2 sm:py-2.5 lg:py-3 min-h-[42px] font-pixel action-btn-text uppercase tracking-wider cursor-pointer text-center touch-manipulation flex-1 md:flex-none"
          >
            Evacuation Guide
          </button>
        </div>
      </div>

      {/* Footer Branding & Prototype Disclaimer */}
      <footer className="w-full max-w-[1440px] text-center space-y-0.5 pt-0.5">
        <div className="flex flex-wrap items-center justify-center gap-3 font-retro text-sm sm:text-base text-[#7fc4ee]">
          <span className="font-pixel text-[8px] text-[#ffe3b0]">A.E.G.I.S.</span>
          <span>&bull;</span>
          <button onClick={() => setActivePanel('settings')} className="hover:text-white cursor-pointer">
            Privacy
          </button>
          <button onClick={() => setActivePanel('settings')} className="hover:text-white cursor-pointer">
            Terms
          </button>
          <button onClick={() => setShowWelcome(true)} className="hover:text-white cursor-pointer">
            Credits
          </button>
        </div>
        <p className="font-retro text-xs sm:text-sm text-[#7fc4ee]/75">
          Fan-made hackathon prototype using simulated data &bull; Stark Industries &times; Avengers Initiative
        </p>
      </footer>
    </div>
  )
}
