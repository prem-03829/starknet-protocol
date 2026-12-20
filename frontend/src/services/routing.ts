import {
  ROAD_HAZARDS,
  RoadHazard,
  SHELTER_SITES,
  THREAT_NODES,
  ThreatNode,
} from '../data/intel'
import { ShelterSite } from '../data/shelters'

export interface RoutePoint {
  id: string
  name: string
  lat: number
  lng: number
  kind:
    | 'origin'
    | 'shelter'
    | 'safe_zone'
    | 'custom'
    | 'catalog'
    | 'rescue_team'
    | 'sos'
    | 'population'
}

export interface RouteStep {
  instruction: string
  roadName: string
  distanceMeters: number
  durationSeconds: number
}

export type RouteStatus = 'RECOMMENDED' | 'CAUTION' | 'HAZARDOUS' | 'UNAVAILABLE'
export type ThreatExposure = 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL' | 'UNVERIFIED'

export function getDynamicRoadStatus(road: RoadHazard, phaseIndex: number): RoadHazard['status'] {
  if (phaseIndex >= road.closeAtPhase) return 'BLOCKED'
  if (phaseIndex === road.closeAtPhase - 1 || road.status === 'CAUTION') return 'CAUTION'
  return 'OPEN'
}

export interface EvaluatedRoute {
  id: string
  index: number
  label: string
  coordinates: [number, number][]
  distanceKm: number
  durationMin: number
  safetyScore: number
  status: RouteStatus
  exposure: ThreatExposure
  isBlocked: boolean
  blockedRoads: string[]
  cautionRoads: string[]
  intersectedThreats: string[]
  threatDistanceKm: number
  warnings: string[]
  steps: RouteStep[]
}

export interface RouteCalculationResult {
  origin: RoutePoint
  destination: RoutePoint
  routes: EvaluatedRoute[]
  provider: 'OSRM Public Routing (OSM)'
  calculatedAt: string
}

const OSRM_BASE_URL = 'https://router.project-osrm.org/route/v1/driving'

/** Haversine distance in meters between two [lat, lng] points. */
export function haversineMeters(a: [number, number], b: [number, number]): number {
  const R = 6371000
  const dLat = ((b[0] - a[0]) * Math.PI) / 180
  const dLng = ((b[1] - a[1]) * Math.PI) / 180
  const lat1 = (a[0] * Math.PI) / 180
  const lat2 = (b[0] * Math.PI) / 180
  const sinDLat = Math.sin(dLat / 2)
  const sinDLng = Math.sin(dLng / 2)
  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)))
}

/** Approximate planar distance in meters from point p to line segment [a, b]. */
function pointToSegmentMeters(
  p: [number, number],
  a: [number, number],
  b: [number, number],
): number {
  const cosLat = Math.cos((p[0] * Math.PI) / 180)
  const mPerDegLat = 111320
  const mPerDegLng = 111320 * Math.max(0.1, cosLat)

  const ax = (a[1] - p[1]) * mPerDegLng
  const ay = (a[0] - p[0]) * mPerDegLat
  const bx = (b[1] - p[1]) * mPerDegLng
  const by = (b[0] - p[0]) * mPerDegLat

  const dx = bx - ax
  const dy = by - ay
  const lenSq = dx * dx + dy * dy
  if (lenSq === 0) return Math.hypot(ax, ay)

  const t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / lenSq))
  const projX = ax + t * dx
  const projY = ay + t * dy
  return Math.hypot(projX, projY)
}

function minDistanceToPolylineMeters(
  point: [number, number],
  polyline: [number, number][],
): number {
  if (polyline.length === 0) return Infinity
  if (polyline.length === 1) return haversineMeters(point, polyline[0])
  let min = Infinity
  for (let i = 0; i < polyline.length - 1; i++) {
    const d = pointToSegmentMeters(point, polyline[i], polyline[i + 1])
    if (d < min) min = d
  }
  return min
}

export interface DirectRouteAssessment {
  threatScore: number
  exposure: ThreatExposure
  blockedRoads: string[]
  cautionRoads: string[]
  warnings: string[]
}

export function assessDirectRoute(
  origin: [number, number],
  destination: [number, number],
  phaseIndex: number,
  doomIntensity: number,
  threats: ThreatNode[] = THREAT_NODES,
  roads: RoadHazard[] = ROAD_HAZARDS,
): DirectRouteAssessment {
  const distanceMeters = haversineMeters(origin, destination)
  const steps = Math.min(160, Math.max(10, Math.ceil(distanceMeters / 200)))
  const samples = Array.from({ length: steps + 1 }, (_, index) => {
    const ratio = index / steps
    return [
      origin[0] + (destination[0] - origin[0]) * ratio,
      origin[1] + (destination[1] - origin[1]) * ratio,
    ] as [number, number]
  })
  const intersectedThreats = new Set<string>()
  const blockedRoads = new Set<string>()
  const cautionRoads = new Set<string>()
  let threatScore = 0
  let proximityRisk = false

  const activeThreats = threats.filter((threat) => (threat.activateAtPhase ?? 0) <= phaseIndex)
  activeThreats.forEach((threat) => {
    const nearestMeters = minDistanceToPolylineMeters([threat.lat, threat.lng], samples)
    const radius = threat.radiusMeters * (1 + doomIntensity * 0.7)
    if (nearestMeters <= radius) {
      intersectedThreats.add(threat.name)
      threatScore = Math.max(threatScore, threat.threatIndex)
    } else if (nearestMeters <= radius * 1.45) {
      threatScore = Math.max(threatScore, Math.round(threat.threatIndex * 0.55))
      proximityRisk = true
    }
  })

  roads.forEach((road) => {
    const status = getDynamicRoadStatus(road, phaseIndex)
    if (status === 'OPEN') return
    if (!samples.some((point) => minDistanceToPolylineMeters(point, road.coordinates) <= 95)) {
      return
    }
    if (status === 'BLOCKED') blockedRoads.add(road.name)
    else cautionRoads.add(road.name)
  })

  const threatSamples = samples.filter((point) =>
    activeThreats.some(
      (threat) =>
        haversineMeters(point, [threat.lat, threat.lng]) <=
        threat.radiusMeters * (1 + doomIntensity * 0.7),
    ),
  ).length
  const threatDistanceKm = (threatSamples / samples.length) * (distanceMeters / 1000)
  let exposure: ThreatExposure = 'LOW'
  if (blockedRoads.size > 0 || intersectedThreats.size >= 2 || threatDistanceKm >= 1.5) {
    exposure = 'CRITICAL'
  } else if (intersectedThreats.size > 0 || threatDistanceKm > 0.25) {
    exposure = 'HIGH'
  } else if (cautionRoads.size > 0 || proximityRisk) {
    exposure = 'MODERATE'
  }

  const warnings = [
    ...(blockedRoads.size > 0 ? [`Blocked road(s): ${[...blockedRoads].join(', ')}`] : []),
    ...(cautionRoads.size > 0 ? [`Caution advisory: ${[...cautionRoads].join(', ')}`] : []),
    ...(intersectedThreats.size > 0
      ? [`Direct path enters simulated threat zone(s): ${[...intersectedThreats].join(', ')}`]
      : []),
  ]

  return {
    threatScore: Math.min(100, Math.round(threatScore * (1 + doomIntensity * 0.2))),
    exposure,
    blockedRoads: [...blockedRoads],
    cautionRoads: [...cautionRoads],
    warnings,
  }
}

function formatManeuver(type?: string, modifier?: string, roadName?: string): string {
  const cleanRoad = roadName && roadName.trim().length > 0 ? roadName.trim() : 'unnamed road'
  const mod = modifier ? ` ${modifier.replace(/_/g, ' ')}` : ''
  switch (type) {
    case 'depart':
      return `Depart onto ${cleanRoad}`
    case 'arrive':
      return `Arrive at destination (${cleanRoad})`
    case 'turn':
      return `Turn${mod} onto ${cleanRoad}`
    case 'roundabout':
    case 'rotary':
      return `Enter roundabout onto ${cleanRoad}`
    case 'merge':
      return `Merge${mod} onto ${cleanRoad}`
    case 'fork':
      return `Keep${mod} at fork onto ${cleanRoad}`
    case 'continue':
    case 'new name':
      return `Continue${mod} on ${cleanRoad}`
    default:
      return `${(type || 'Proceed').replace(/_/g, ' ')}${mod} on ${cleanRoad}`
  }
}

function isValidCoord(pt: RoutePoint): boolean {
  return (
    Number.isFinite(pt.lat) &&
    Number.isFinite(pt.lng) &&
    pt.lat >= -90 &&
    pt.lat <= 90 &&
    pt.lng >= -180 &&
    pt.lng <= 180
  )
}

interface OsrmStepRaw {
  distance: number
  duration: number
  name?: string
  maneuver?: {
    type?: string
    modifier?: string
  }
}

interface OsrmRouteRaw {
  distance: number
  duration: number
  geometry: {
    type: 'LineString'
    coordinates: [number, number][]
  }
  legs?: {
    steps?: OsrmStepRaw[]
  }[]
}

interface OsrmResponseRaw {
  code: string
  message?: string
  routes?: OsrmRouteRaw[]
}

/**
 * Fetches real road-network routes from OSRM public routing service.
 * Throws descriptive errors on invalid coordinates, unavailable routes, or network failures.
 * Never fabricates a straight-line fallback.
 */
export async function fetchRoadRoutes(
  origin: RoutePoint,
  destination: RoutePoint,
  signal?: AbortSignal,
): Promise<{
  rawRoutes: {
    coordinates: [number, number][]
    distanceKm: number
    durationMin: number
    steps: RouteStep[]
  }[]
}> {
  if (!isValidCoord(origin) || !isValidCoord(destination)) {
    throw new Error('INVALID_COORDS: Origin or destination coordinates are out of bounds.')
  }

  if (haversineMeters([origin.lat, origin.lng], [destination.lat, destination.lng]) < 25) {
    throw new Error('SAME_POINT: Origin and destination are at the same location.')
  }

  const url = `${OSRM_BASE_URL}/${origin.lng},${origin.lat};${destination.lng},${destination.lat}?overview=full&geometries=geojson&alternatives=true&steps=true`

  const timeoutController = new AbortController()
  const timeoutId = window.setTimeout(() => timeoutController.abort(), 12000)

  const onExternalAbort = () => timeoutController.abort()
  signal?.addEventListener('abort', onExternalAbort)

  try {
    const res = await fetch(url, { signal: timeoutController.signal })
    if (!res.ok) {
      throw new Error(`ROUTING_HTTP_${res.status}: Routing service returned HTTP ${res.status}.`)
    }
    const data = (await res.json()) as OsrmResponseRaw
    if (data.code !== 'Ok' || !data.routes || data.routes.length === 0) {
      throw new Error(
        `NO_ROUTE: ${data.message || 'No drivable road route found between these coordinates.'}`,
      )
    }

    const rawRoutes = data.routes.map((r) => {
      const coordinates: [number, number][] = r.geometry.coordinates.map(([lng, lat]) => [
        lat,
        lng,
      ])
      const steps: RouteStep[] = (r.legs ?? []).flatMap((leg) =>
        (leg.steps ?? []).map((st) => ({
          instruction: formatManeuver(st.maneuver?.type, st.maneuver?.modifier, st.name),
          roadName: st.name || '',
          distanceMeters: Math.round(st.distance),
          durationSeconds: Math.round(st.duration),
        })),
      )

      return {
        coordinates,
        distanceKm: Number((r.distance / 1000).toFixed(2)),
        durationMin: Math.max(1, Math.round(r.duration / 60)),
        steps,
      }
    })

    return { rawRoutes }
  } catch (err) {
    if (signal?.aborted) {
      throw new DOMException('Routing request cancelled', 'AbortError')
    }
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('ROUTING_TIMEOUT: Public OSRM routing service timed out.')
    }
    if (err instanceof TypeError) {
      throw new Error('NETWORK_ERROR: Unable to reach public OSRM routing service.')
    }
    throw err
  } finally {
    window.clearTimeout(timeoutId)
    signal?.removeEventListener('abort', onExternalAbort)
  }
}

/**
 * Evaluates candidate OSRM road routes against active DOOM simulation threats,
 * blocked roads, and destination shelter status/capacity.
 */
export function evaluateRoutesSafety(
  rawRoutes: {
    coordinates: [number, number][]
    distanceKm: number
    durationMin: number
    steps: RouteStep[]
  }[],
  destination: RoutePoint,
  phaseIndex: number,
  doomIntensity: number,
  threats: ThreatNode[] = THREAT_NODES,
  roads: RoadHazard[] = ROAD_HAZARDS,
  shelters: ShelterSite[] = SHELTER_SITES,
): EvaluatedRoute[] {
  const activeThreats = threats.filter((t) => (t.activateAtPhase ?? 0) <= phaseIndex)

  const destShelter = shelters.find((s) => s.id === destination.id)
  let shelterPenalty = 0
  let shelterWarning: string | null = null
  if (destShelter) {
    if (destShelter.status === 'CLOSED' || destShelter.status === 'FULL') {
      shelterPenalty = 100
      shelterWarning = `Destination ${destShelter.name} is ${destShelter.status}.`
    } else if (destShelter.status === 'NEAR FULL') {
      shelterPenalty = 15
      shelterWarning = `Destination ${destShelter.name} is NEAR FULL (${destShelter.occupancy}/${destShelter.totalCapacity}).`
    }
  }

  const evaluated = rawRoutes.map((route, idx) => {
    const coords = route.coordinates
    const blockedRoads = new Set<string>()
    const cautionRoads = new Set<string>()
    const intersectedThreats = new Set<string>()
    let threatDistanceMeters = 0
    let proximityPenalty = 0

    // Sample vertices along road geometry (cap stride for fast evaluation)
    const stride = Math.max(1, Math.floor(coords.length / 180))
    const sampled: [number, number][] = []
    for (let i = 0; i < coords.length; i += stride) {
      sampled.push(coords[i])
    }
    if (coords.length > 1) sampled.push(coords[coords.length - 1])

    // 1. Check road hazards (blocked vs caution)
    roads.forEach((road) => {
      const roadStatus = getDynamicRoadStatus(road, phaseIndex)
      if (roadStatus === 'OPEN') return

      for (const pt of sampled) {
        if (minDistanceToPolylineMeters(pt, road.coordinates) <= 95) {
          if (roadStatus === 'BLOCKED') blockedRoads.add(road.name)
          else cautionRoads.add(road.name)
          break
        }
      }
    })

    // 2. Check distance through active threat zones & proximity
    for (let i = 0; i < sampled.length; i++) {
      const pt = sampled[i]
      const segLen = i > 0 ? haversineMeters(sampled[i - 1], pt) : 0
      let insideThreat = false

      for (const node of activeThreats) {
        const effRadius = node.radiusMeters * (1 + doomIntensity * 0.7)
        const dist = haversineMeters(pt, [node.lat, node.lng])
        if (dist <= effRadius) {
          intersectedThreats.add(node.name)
          insideThreat = true
        } else if (dist <= effRadius * 1.45) {
          proximityPenalty = Math.max(proximityPenalty, 10)
        }
      }

      if (insideThreat) {
        threatDistanceMeters += segLen
      }
    }

    const threatDistanceKm = Number((threatDistanceMeters / 1000).toFixed(2))
    const isBlocked = blockedRoads.size > 0
    const warnings: string[] = []

    if (isBlocked) {
      warnings.push(`Blocked road(s): ${Array.from(blockedRoads).join(', ')}`)
    }
    if (cautionRoads.size > 0) {
      warnings.push(`Caution advisory: ${Array.from(cautionRoads).join(', ')}`)
    }
    if (intersectedThreats.size > 0) {
      warnings.push(
        `Enters active threat zone(s): ${Array.from(intersectedThreats).join(', ')} (${threatDistanceKm} km)`,
      )
    }
    if (shelterWarning) {
      warnings.push(shelterWarning)
    }

    let score = 100
    score -= cautionRoads.size * 14
    score -= intersectedThreats.size * 18
    score -= Math.min(35, Math.round(threatDistanceKm * 12))
    score -= proximityPenalty
    score -= shelterPenalty
    if (isBlocked) score = 0
    score = Math.max(0, Math.min(100, score))

    let status: RouteStatus = 'RECOMMENDED'
    if (isBlocked) status = 'UNAVAILABLE'
    else if (score < 45) status = 'HAZARDOUS'
    else if (score < 78 || cautionRoads.size > 0 || intersectedThreats.size > 0) status = 'CAUTION'

    let exposure: ThreatExposure = 'LOW'
    if (isBlocked || intersectedThreats.size >= 2 || threatDistanceKm >= 1.5) exposure = 'CRITICAL'
    else if (intersectedThreats.size === 1 || threatDistanceKm > 0.25) exposure = 'HIGH'
    else if (cautionRoads.size > 0 || proximityPenalty > 0) exposure = 'MODERATE'

    return {
      id: `osrm-route-${idx}`,
      index: idx,
      label: idx === 0 ? 'PRIMARY ROAD ROUTE' : `ALTERNATIVE ${idx}`,
      coordinates: coords,
      distanceKm: route.distanceKm,
      durationMin: route.durationMin,
      safetyScore: score,
      status,
      exposure,
      isBlocked,
      blockedRoads: Array.from(blockedRoads),
      cautionRoads: Array.from(cautionRoads),
      intersectedThreats: Array.from(intersectedThreats),
      threatDistanceKm,
      warnings,
      steps: route.steps,
    }
  })

  // Prefer non-blocked routes with highest safety score, then shortest duration
  evaluated.sort((a, b) => {
    if (a.isBlocked !== b.isBlocked) return a.isBlocked ? 1 : -1
    if (b.safetyScore !== a.safetyScore) return b.safetyScore - a.safetyScore
    return a.durationMin - b.durationMin
  })

  return evaluated.map((r, rank) => ({
    ...r,
    label: rank === 0 && !r.isBlocked ? 'RECOMMENDED ROAD ROUTE' : `ALTERNATIVE ${rank}`,
  }))
}
