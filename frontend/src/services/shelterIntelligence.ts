import { getShelterStatus, createShelterRecord, ShelterFacilities, ShelterSite } from '../data/shelters'
import { RoadHazard, ThreatNode } from '../data/intel'
import { getDynamicRoadStatus, haversineMeters } from './routing'

export type ShelterFacilityKey = keyof ShelterFacilities

export interface ShelterRecommendationOptions {
  origin: [number, number]
  phaseIndex: number
  doomIntensity: number
  threats: ThreatNode[]
  roads: RoadHazard[]
  requiredFacilities: ShelterFacilityKey[]
  minimumCapacity: number
}

export interface ShelterRecommendation {
  shelter: ShelterSite
  distanceKm: number
  suitabilityScore: number
  threatExposure: number
  blockedRoads: string[]
  cautionRoads: string[]
  reasons: string[]
}

const FACILITY_LABELS: Record<ShelterFacilityKey, string> = {
  medicalSupport: 'MEDICAL SUPPORT',
  food: 'FOOD AVAILABLE',
  water: 'WATER AVAILABLE',
  electricity: 'ELECTRICITY',
  accessibilitySupport: 'ACCESSIBILITY SUPPORT',
  emergencyAssistance: 'EMERGENCY ASSISTANCE',
}

function pointToSegmentMeters(
  point: [number, number],
  start: [number, number],
  end: [number, number],
): number {
  const metersPerDegreeLat = 111320
  const metersPerDegreeLng = metersPerDegreeLat * Math.max(0.1, Math.cos((point[0] * Math.PI) / 180))
  const startX = (start[1] - point[1]) * metersPerDegreeLng
  const startY = (start[0] - point[0]) * metersPerDegreeLat
  const endX = (end[1] - point[1]) * metersPerDegreeLng
  const endY = (end[0] - point[0]) * metersPerDegreeLat
  const dx = endX - startX
  const dy = endY - startY
  const lengthSquared = dx * dx + dy * dy
  if (lengthSquared === 0) return Math.hypot(startX, startY)
  const t = Math.max(0, Math.min(1, -(startX * dx + startY * dy) / lengthSquared))
  return Math.hypot(startX + t * dx, startY + t * dy)
}

function pointToPolylineMeters(point: [number, number], line: [number, number][]): number {
  if (line.length === 0) return Infinity
  if (line.length === 1) return haversineMeters(point, line[0])
  let minimum = Infinity
  for (let index = 0; index < line.length - 1; index += 1) {
    minimum = Math.min(minimum, pointToSegmentMeters(point, line[index], line[index + 1]))
  }
  return minimum
}

function sampleDirectRoute(start: [number, number], end: [number, number]): [number, number][] {
  const steps = Math.min(160, Math.max(10, Math.ceil(haversineMeters(start, end) / 200)))
  return Array.from({ length: steps + 1 }, (_, index) => {
    const ratio = index / steps
    return [
      start[0] + (end[0] - start[0]) * ratio,
      start[1] + (end[1] - start[1]) * ratio,
    ]
  })
}

export function assignEvacuees(
  shelters: ShelterSite[],
  shelterId: string,
  count: number,
  updatedAt = new Date().toISOString(),
): ShelterSite[] {
  if (!Number.isSafeInteger(count) || count < 1) {
    throw new Error('Evacuee assignment must be a positive whole number.')
  }
  const selected = shelters.find((shelter) => shelter.id === shelterId)
  if (!selected) throw new Error(`Unknown shelter: ${shelterId}`)
  if (selected.status === 'CLOSED' || count > selected.availableCapacity) {
    throw new Error('Assignment exceeds this shelter’s available capacity.')
  }

  return shelters.map((shelter) =>
    shelter.id === shelterId
      ? createShelterRecord({
          ...shelter,
          occupancy: shelter.occupancy + count,
          lastUpdated: updatedAt,
        })
      : shelter,
  )
}

export function getShelterRecommendations(
  shelters: ShelterSite[],
  options: ShelterRecommendationOptions,
): ShelterRecommendation[] {
  const { origin, phaseIndex, doomIntensity, threats, roads, requiredFacilities, minimumCapacity } =
    options
  const activeThreats = threats.filter((threat) => (threat.activateAtPhase ?? 0) <= phaseIndex)

  return shelters
    .filter(
      (shelter) =>
        shelter.status !== 'FULL' &&
        shelter.status !== 'CLOSED' &&
        shelter.availableCapacity >= minimumCapacity &&
        requiredFacilities.every((facility) => shelter.facilities[facility]),
    )
    .map((shelter) => {
      const destination: [number, number] = [shelter.lat, shelter.lng]
      const routeSamples = sampleDirectRoute(origin, destination)
      const distanceKm = haversineMeters(origin, destination) / 1000
      let threatExposure = shelter.threatExposure

      activeThreats.forEach((threat) => {
        const distance = pointToSegmentMeters([threat.lat, threat.lng], origin, destination)
        const radius = threat.radiusMeters * (1 + doomIntensity * 0.7)
        if (distance <= radius) {
          threatExposure = Math.max(threatExposure, threat.threatIndex)
        } else if (distance <= radius * 1.45) {
          threatExposure = Math.max(threatExposure, Math.round(threat.threatIndex * 0.55))
        }
      })
      threatExposure = Math.min(100, Math.round(threatExposure * (1 + doomIntensity * 0.2)))

      const blockedRoads = new Set<string>()
      const cautionRoads = new Set<string>()
      roads.forEach((road) => {
        const status = getDynamicRoadStatus(road, phaseIndex)
        if (status === 'OPEN') return
        const nearRoute = routeSamples.some(
          (point) => pointToPolylineMeters(point, road.coordinates) <= 120,
        )
        if (!nearRoute) return
        if (status === 'BLOCKED') blockedRoads.add(road.name)
        else cautionRoads.add(road.name)
      })

      const capacityRatio = shelter.availableCapacity / shelter.totalCapacity
      const capacityBonus = Math.round(Math.min(16, capacityRatio * 20))
      const distancePenalty = Math.min(24, Math.round(distanceKm * 2))
      const roadPenalty = blockedRoads.size * 35 + cautionRoads.size * 12
      const suitabilityScore = Math.max(
        0,
        Math.min(
          100,
          100 - distancePenalty - Math.round(threatExposure * 0.5) + capacityBonus - roadPenalty,
        ),
      )
      const reasons = [
        ...(threatExposure < 30 ? ['LOW THREAT EXPOSURE'] : []),
        ...(shelter.availableCapacity >= minimumCapacity ? ['CAPACITY AVAILABLE'] : []),
        ...requiredFacilities.map((facility) => FACILITY_LABELS[facility]),
        ...(blockedRoads.size === 0 && cautionRoads.size === 0
          ? ['ACCESSIBLE ROUTE (SIMULATED)']
          : []),
      ]

      return {
        shelter,
        distanceKm: Number(distanceKm.toFixed(2)),
        suitabilityScore,
        threatExposure,
        blockedRoads: [...blockedRoads],
        cautionRoads: [...cautionRoads],
        reasons,
      }
    })
    .sort((a, b) => b.suitabilityScore - a.suitabilityScore || a.distanceKm - b.distanceKm)
}

export { getShelterStatus }
