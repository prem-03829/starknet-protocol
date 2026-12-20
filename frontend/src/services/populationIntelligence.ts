import { EvacuationOperation, PopulationLocalityStats, PopulationThreatSeverity, POPULATION_LOCALITY_DEMO_DATA } from '../data/population'
import { RoadHazard, ThreatNode } from '../data/intel'
import { ShelterSite } from '../data/shelters'
import {
  assignEvacuees,
  getShelterRecommendations,
  ShelterRecommendation,
} from './shelterIntelligence'
import { haversineMeters } from './routing'

const SEVERITY_RANK: Record<PopulationThreatSeverity, number> = {
  NOMINAL: 0,
  ELEVATED: 1,
  HIGH: 2,
  CRITICAL: 3,
}

let operationSequence = 0

function createOperationId(): string {
  const randomId = globalThis.crypto?.randomUUID?.()
  if (randomId) return `EVAC-${randomId}`
  operationSequence += 1
  return `EVAC-${Date.now().toString(36)}-${operationSequence.toString(36)}`
}

function isActiveThreat(threat: ThreatNode, phaseIndex: number): boolean {
  return (threat.activateAtPhase ?? 0) <= phaseIndex
}

export function getShelterReservedCapacity(
  operations: EvacuationOperation[],
  shelterId: string,
  excludingOperationId?: string,
): number {
  return operations.reduce(
    (reserved, operation) =>
      operation.id !== excludingOperationId &&
      operation.destinationShelterId === shelterId &&
      operation.status !== 'COMPLETED'
        ? reserved + operation.remainingCount
        : reserved,
    0,
  )
}

export function getCommittedEvacuees(
  operations: EvacuationOperation[],
  localityId: string,
): number {
  return operations.reduce(
    (committed, operation) =>
      operation.localityId === localityId ? committed + operation.targetEvacuees : committed,
    0,
  )
}

export function isShelterInActiveThreatZone(
  shelter: ShelterSite,
  threats: ThreatNode[],
  phaseIndex: number,
  doomIntensity: number,
): boolean {
  return threats.some((threat) => {
    if (!isActiveThreat(threat, phaseIndex)) return false
    const distance = haversineMeters([shelter.lat, shelter.lng], [threat.lat, threat.lng])
    return distance <= threat.radiusMeters * (1 + doomIntensity * 0.7)
  })
}

export function calculatePopulationLocalities(
  shelters: ShelterSite[],
  threats: ThreatNode[],
  phaseIndex: number,
  doomIntensity: number,
  operations: EvacuationOperation[],
): PopulationLocalityStats[] {
  return POPULATION_LOCALITY_DEMO_DATA.map((locality) => {
    const referenceShelter = shelters.find((shelter) => shelter.id === locality.referenceShelterId)
    if (!referenceShelter) {
      throw new Error(
        `Population locality "${locality.locality}" references missing shelter "${locality.referenceShelterId}".`,
      )
    }

    const boundaryRadiusMeters = Math.sqrt(locality.estimatedAreaKm2 / Math.PI) * 1000
    let unaffectedFraction = 1
    let threatSeverity: PopulationThreatSeverity = 'NOMINAL'
    const affectedByThreats: string[] = []

    for (const threat of threats) {
      if (!isActiveThreat(threat, phaseIndex)) continue
      const threatRadius = threat.radiusMeters * (1 + doomIntensity * 0.7)
      const distance = haversineMeters(
        [referenceShelter.lat, referenceShelter.lng],
        [threat.lat, threat.lng],
      )
      const affectedAreaRatio = Math.min(
        1,
        (threatRadius / boundaryRadiusMeters) ** 2,
      )
      const proximity = Math.max(
        0,
        1 - distance / (boundaryRadiusMeters + threatRadius),
      )
      const overlap = affectedAreaRatio * proximity
      if (overlap <= 0) continue

      const impact = overlap * Math.max(0, Math.min(1, threat.threatIndex / 100))
      unaffectedFraction *= 1 - impact
      affectedByThreats.push(threat.name)
      if ((SEVERITY_RANK[threat.severity] ?? 0) > SEVERITY_RANK[threatSeverity]) {
        threatSeverity = threat.severity
      }
    }

    const affectedPopulation = Math.min(
      locality.estimatedPopulation,
      Math.round(locality.estimatedPopulation * (1 - unaffectedFraction)),
    )
    const peopleRequiringEvacuation = Math.round(
      affectedPopulation * locality.evacuationShare,
    )
    const localityOperations = operations.filter((operation) => operation.localityId === locality.id)
    const peopleSafelyAccommodated = Math.min(
      affectedPopulation,
      localityOperations.reduce((total, operation) => total + operation.evacuatedCount, 0),
    )
    const peopleCurrentlyEvacuating = Math.min(
      Math.max(0, affectedPopulation - peopleSafelyAccommodated),
      localityOperations.reduce(
        (total, operation) =>
          operation.status === 'IN_PROGRESS' ? total + operation.remainingCount : total,
        0,
      ),
    )
    const remainingEvacuationCount = Math.max(
      0,
      peopleRequiringEvacuation - peopleSafelyAccommodated,
    )
    const peopleAwaitingAssistance = Math.max(
      0,
      remainingEvacuationCount - peopleCurrentlyEvacuating,
    )

    return {
      ...locality,
      lat: referenceShelter.lat,
      lng: referenceShelter.lng,
      boundaryRadiusMeters,
      estimatedDensityPerKm2: Math.round(locality.estimatedPopulation / locality.estimatedAreaKm2),
      affectedPopulation,
      peopleRequiringEvacuation,
      peopleCurrentlyEvacuating,
      peopleSafelyAccommodated,
      peopleAwaitingAssistance,
      remainingEvacuationCount,
      threatSeverity,
      affectedByThreats,
      highPriority:
        peopleRequiringEvacuation > 0 &&
        (threatSeverity === 'CRITICAL' || threatSeverity === 'HIGH'),
    }
  })
}

export function getEvacuationShelterRecommendations(
  locality: PopulationLocalityStats,
  shelters: ShelterSite[],
  operations: EvacuationOperation[],
  threats: ThreatNode[],
  roads: RoadHazard[],
  phaseIndex: number,
  doomIntensity: number,
  minimumCapacity: number,
  excludingOperationId?: string,
): ShelterRecommendation[] {
  const availableShelters = shelters
    .filter(
      (shelter) =>
        (shelter.region === 'PANVEL' || shelter.region === 'NAVI MUMBAI') &&
        shelter.status !== 'CLOSED' &&
        !isShelterInActiveThreatZone(shelter, threats, phaseIndex, doomIntensity),
    )
    .map((shelter) => ({
      ...shelter,
      availableCapacity: Math.max(
        0,
        shelter.availableCapacity -
          getShelterReservedCapacity(operations, shelter.id, excludingOperationId),
      ),
    }))

  return getShelterRecommendations(availableShelters, {
    origin: [locality.lat, locality.lng],
    phaseIndex,
    doomIntensity,
    threats,
    roads,
    requiredFacilities: [],
    minimumCapacity,
  })
}

export interface CreateEvacuationOperationOptions {
  locality: PopulationLocalityStats
  shelters: ShelterSite[]
  operations: EvacuationOperation[]
  threats: ThreatNode[]
  phaseIndex: number
  doomIntensity: number
  destinationShelterId: string
  targetEvacuees: number
  createdAt?: string
}

export function createEvacuationOperation(
  options: CreateEvacuationOperationOptions,
): EvacuationOperation {
  const {
    locality,
    shelters,
    operations,
    threats,
    phaseIndex,
    doomIntensity,
    destinationShelterId,
    targetEvacuees,
  } = options
  if (!Number.isSafeInteger(targetEvacuees) || targetEvacuees < 1) {
    throw new Error('Evacuation target must be a positive whole number.')
  }
  const remainingNeed = Math.max(
    0,
    locality.peopleRequiringEvacuation - getCommittedEvacuees(operations, locality.id),
  )
  if (targetEvacuees > remainingNeed) {
    throw new Error(`Target exceeds the ${remainingNeed} evacuees not already assigned.`)
  }

  const destination = shelters.find((shelter) => shelter.id === destinationShelterId)
  if (!destination) throw new Error(`Unknown destination shelter: ${destinationShelterId}`)
  if (destination.status === 'CLOSED') {
    throw new Error('A closed shelter cannot be assigned as an evacuation destination.')
  }
  if (isShelterInActiveThreatZone(destination, threats, phaseIndex, doomIntensity)) {
    throw new Error('Destination shelter is inside a simulated active threat zone.')
  }

  const unreservedCapacity =
    destination.availableCapacity -
    getShelterReservedCapacity(operations, destination.id)
  if (targetEvacuees > unreservedCapacity) {
    throw new Error(`Destination has only ${Math.max(0, unreservedCapacity)} unreserved spaces.`)
  }

  return {
    id: createOperationId(),
    localityId: locality.id,
    locality: locality.locality,
    destinationShelterId,
    targetEvacuees,
    evacuatedCount: 0,
    remainingCount: targetEvacuees,
    status: 'PLANNED',
    createdAt: options.createdAt ?? new Date().toISOString(),
    isSimulated: true,
  }
}

function updateOperation(
  operations: EvacuationOperation[],
  operationId: string,
  transform: (operation: EvacuationOperation) => EvacuationOperation,
): EvacuationOperation[] {
  let found = false
  const updated = operations.map((operation) => {
    if (operation.id !== operationId) return operation
    found = true
    return transform(operation)
  })
  if (!found) throw new Error(`Unknown evacuation operation: ${operationId}`)
  return updated
}

export function startEvacuationOperation(
  operations: EvacuationOperation[],
  operationId: string,
  shelters: ShelterSite[],
  threats: ThreatNode[],
  phaseIndex: number,
  doomIntensity: number,
): EvacuationOperation[] {
  return updateOperation(operations, operationId, (operation) => {
    if (operation.status !== 'PLANNED' && operation.status !== 'PAUSED') {
      throw new Error('Only planned or paused operations can be started.')
    }
    const destination = shelters.find((shelter) => shelter.id === operation.destinationShelterId)
    if (!destination || destination.status === 'CLOSED') {
      throw new Error('The operation destination is unavailable.')
    }
    if (isShelterInActiveThreatZone(destination, threats, phaseIndex, doomIntensity)) {
      throw new Error('The destination is inside a simulated threat zone; reassign it first.')
    }
    const capacityForOperation =
      destination.availableCapacity -
      getShelterReservedCapacity(operations, destination.id, operation.id)
    if (capacityForOperation < operation.remainingCount) {
      throw new Error('Destination capacity changed; reassign the operation to an available shelter.')
    }
    return { ...operation, status: 'IN_PROGRESS' }
  })
}

export function pauseEvacuationOperation(
  operations: EvacuationOperation[],
  operationId: string,
): EvacuationOperation[] {
  return updateOperation(operations, operationId, (operation) => {
    if (operation.status !== 'IN_PROGRESS') {
      throw new Error('Only an in-progress operation can be paused.')
    }
    return { ...operation, status: 'PAUSED' }
  })
}

export function processEvacuationArrivals(
  operations: EvacuationOperation[],
  shelters: ShelterSite[],
  operationId: string,
  threats: ThreatNode[],
  phaseIndex: number,
  doomIntensity: number,
  updatedAt = new Date().toISOString(),
): { operations: EvacuationOperation[]; shelters: ShelterSite[] } {
  const operation = operations.find((entry) => entry.id === operationId)
  if (!operation) throw new Error(`Unknown evacuation operation: ${operationId}`)
  if (operation.status !== 'IN_PROGRESS') {
    throw new Error('Start the operation before processing simulated arrivals.')
  }
  const destination = shelters.find((shelter) => shelter.id === operation.destinationShelterId)
  if (!destination || destination.status === 'CLOSED' || destination.availableCapacity === 0) {
    throw new Error('The operation destination has no available capacity.')
  }
  if (isShelterInActiveThreatZone(destination, threats, phaseIndex, doomIntensity)) {
    throw new Error('Arrival paused: destination is inside a simulated active threat zone.')
  }

  const batchSize = Math.max(1, Math.ceil(operation.targetEvacuees * 0.25))
  const arrivalCount = Math.min(operation.remainingCount, batchSize)
  const updatedShelters = assignEvacuees(shelters, destination.id, arrivalCount, updatedAt)
  const updatedOperations = updateOperation(operations, operationId, (current) => ({
    ...current,
    evacuatedCount: current.evacuatedCount + arrivalCount,
    remainingCount: current.remainingCount - arrivalCount,
  }))

  return { operations: updatedOperations, shelters: updatedShelters }
}

export function completeEvacuationOperation(
  operations: EvacuationOperation[],
  operationId: string,
): EvacuationOperation[] {
  return updateOperation(operations, operationId, (operation) => {
    if (operation.status !== 'IN_PROGRESS' || operation.remainingCount !== 0) {
      throw new Error('Complete all simulated arrivals before closing the operation.')
    }
    return { ...operation, status: 'COMPLETED' }
  })
}

export function reassignEvacuationDestination(
  operations: EvacuationOperation[],
  operationId: string,
  destinationShelterId: string,
  shelters: ShelterSite[],
  threats: ThreatNode[],
  phaseIndex: number,
  doomIntensity: number,
): EvacuationOperation[] {
  return updateOperation(operations, operationId, (operation) => {
    if (operation.status === 'COMPLETED' || operation.remainingCount < 1) {
      throw new Error('A completed operation has no evacuees to reassign.')
    }
    const destination = shelters.find((shelter) => shelter.id === destinationShelterId)
    if (!destination || destination.status === 'CLOSED') {
      throw new Error('Choose an open destination shelter.')
    }
    if (isShelterInActiveThreatZone(destination, threats, phaseIndex, doomIntensity)) {
      throw new Error('Choose a destination outside simulated active threat zones.')
    }
    const unreservedCapacity =
      destination.availableCapacity -
      getShelterReservedCapacity(operations, destination.id, operation.id)
    if (operation.remainingCount > unreservedCapacity) {
      throw new Error(`Destination has only ${Math.max(0, unreservedCapacity)} unreserved spaces.`)
    }
    return { ...operation, destinationShelterId }
  })
}
