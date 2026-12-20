import {
  RescueCapability,
  RescueTeam,
  SosCategory,
  SosHistoryEntry,
  SosLocationSource,
  SosRequest,
  SosSeverity,
  SosStatus,
} from '../data/rescue'
import { RoadHazard, ThreatNode } from '../data/intel'
import { assessDirectRoute, haversineMeters } from './routing'

export interface SosDraftLocation {
  lat: number
  lng: number
  source: 'GPS' | 'MAP'
  label: string
}

export interface SosDraft {
  caller: string
  category: SosCategory
  severity: SosSeverity
  description: string
  location: SosDraftLocation | null
}

export interface CreateSosInput {
  caller: string
  category: SosCategory
  severity: SosSeverity
  description: string
  location: {
    lat: number
    lng: number
    source: SosLocationSource
    label: string
  }
}

export interface RescueTeamRecommendation {
  team: RescueTeam
  distanceKm: number
  suitabilityScore: number
  exposure: string
  threatScore: number
  warnings: string[]
}

let fallbackIdSequence = 0

function generateSosId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `SOS-${crypto.randomUUID()}`
  }
  fallbackIdSequence += 1
  return `SOS-${Date.now().toString(36)}-${fallbackIdSequence.toString(36)}`
}

export function createSosRequest(
  input: CreateSosInput,
  createdAt = new Date().toISOString(),
): SosRequest {
  const caller = input.caller.trim() || 'LOCAL REPORTER'
  const description = input.description.trim()
  if (!description) throw new Error('Enter a short emergency description.')
  if (
    !Number.isFinite(input.location.lat) ||
    !Number.isFinite(input.location.lng) ||
    input.location.lat < -90 ||
    input.location.lat > 90 ||
    input.location.lng < -180 ||
    input.location.lng > 180
  ) {
    throw new Error('Choose a valid GPS or map location before submitting.')
  }
  if (!Number.isFinite(Date.parse(createdAt))) {
    throw new Error('SOS creation timestamp is invalid.')
  }

  const received: SosHistoryEntry = {
    status: 'RECEIVED',
    at: createdAt,
    note: `REQUEST RECEIVED FROM ${input.location.label.toUpperCase()}`,
  }
  return {
    id: generateSosId(),
    caller,
    category: input.category,
    severity: input.severity,
    description,
    lat: input.location.lat,
    lng: input.location.lng,
    locationSource: input.location.source,
    createdAt,
    status: 'RECEIVED',
    history: [received],
    assignedTeamId: null,
    isSimulated: true,
  }
}

export function requiredCapability(category: SosCategory): RescueCapability {
  switch (category) {
    case 'MEDICAL':
      return 'MEDICAL'
    case 'TRAPPED':
      return 'EXTRACTION'
    case 'FOOD & WATER':
      return 'SUPPLIES'
    case 'EVACUATION':
    case 'OTHER':
      return 'GENERAL RESCUE'
  }
}

export function recommendRescueTeams(
  request: SosRequest,
  teams: RescueTeam[],
  phaseIndex: number,
  doomIntensity: number,
  threats: ThreatNode[],
  roads: RoadHazard[],
): RescueTeamRecommendation[] {
  const capability = requiredCapability(request.category)
  return teams
    .filter(
      (team) => team.availability === 'AVAILABLE' && team.capabilities.includes(capability),
    )
    .map((team) => {
      const distanceKm =
        haversineMeters([team.lat, team.lng], [request.lat, request.lng]) / 1000
      const assessment = assessDirectRoute(
        [team.lat, team.lng],
        [request.lat, request.lng],
        phaseIndex,
        doomIntensity,
        threats,
        roads,
      )
      const distancePenalty = Math.min(35, Math.round(distanceKm * 4))
      const roadPenalty = assessment.blockedRoads.length * 30 + assessment.cautionRoads.length * 10
      const suitabilityScore = Math.max(
        0,
        Math.min(100, 100 - distancePenalty - Math.round(assessment.threatScore * 0.45) - roadPenalty),
      )
      const reasons = [
        `CAPABILITY MATCH: ${capability}`,
        ...(assessment.exposure === 'LOW'
          ? ['LOW SIMULATED THREAT EXPOSURE']
          : [`SIMULATED THREAT EXPOSURE: ${assessment.exposure}`]),
        ...(assessment.blockedRoads.length === 0 ? ['NO SIMULATED ROAD CLOSURE'] : []),
      ]

      return {
        team,
        distanceKm: Number(distanceKm.toFixed(2)),
        suitabilityScore,
        exposure: assessment.exposure,
        threatScore: assessment.threatScore,
        warnings: [...reasons, ...assessment.warnings],
      }
    })
    .sort(
      (a, b) =>
        b.suitabilityScore - a.suitabilityScore ||
        a.distanceKm - b.distanceKm ||
        a.team.id.localeCompare(b.team.id),
    )
}

export function dispatchRescueTeam(
  requests: SosRequest[],
  teams: RescueTeam[],
  requestId: string,
  teamId: string,
  at = new Date().toISOString(),
): { requests: SosRequest[]; teams: RescueTeam[] } {
  const request = requests.find((entry) => entry.id === requestId)
  const team = teams.find((entry) => entry.id === teamId)
  if (!request) throw new Error(`Unknown SOS request: ${requestId}`)
  if (!team) throw new Error(`Unknown rescue team: ${teamId}`)
  if (request.status !== 'ACKNOWLEDGED') {
    throw new Error('A request must be acknowledged before dispatch.')
  }
  if (team.availability !== 'AVAILABLE' || team.assignedRequestId !== null) {
    throw new Error('This simulated team is already assigned.')
  }
  const capability = requiredCapability(request.category)
  if (!team.capabilities.includes(capability)) {
    throw new Error(`Team does not meet the ${capability} capability requirement.`)
  }

  const dispatched: SosRequest = {
    ...request,
    status: 'TEAM DISPATCHED',
    assignedTeamId: team.id,
    history: [
      ...request.history,
      { status: 'TEAM DISPATCHED', at, note: `SIMULATED TEAM DISPATCHED: ${team.name}` },
    ],
  }
  return {
    requests: requests.map((entry) => (entry.id === requestId ? dispatched : entry)),
    teams: teams.map((entry) =>
      entry.id === teamId
        ? { ...entry, availability: 'ASSIGNED', assignedRequestId: requestId }
        : entry,
    ),
  }
}

const NEXT_LIFECYCLE_STATUS: Partial<Record<SosStatus, SosStatus>> = {
  RECEIVED: 'ACKNOWLEDGED',
  'TEAM DISPATCHED': 'RESCUE IN PROGRESS',
  'RESCUE IN PROGRESS': 'RESOLVED',
}

export function advanceSosRequest(
  request: SosRequest,
  nextStatus: SosStatus,
  at = new Date().toISOString(),
): SosRequest {
  if (NEXT_LIFECYCLE_STATUS[request.status] !== nextStatus) {
    throw new Error(`Invalid SOS lifecycle transition: ${request.status} → ${nextStatus}.`)
  }
  if (nextStatus === 'RESCUE IN PROGRESS' && !request.assignedTeamId) {
    throw new Error('Dispatch a rescue team before starting rescue in progress.')
  }

  const note =
    nextStatus === 'ACKNOWLEDGED'
      ? 'REQUEST ACKNOWLEDGED BY DEMO DISPATCH'
      : nextStatus === 'RESCUE IN PROGRESS'
        ? 'RESCUE IN PROGRESS — SIMULATED TEAM ON SCENE'
        : 'REQUEST RESOLVED — SIMULATED RESCUE COMPLETE'
  return {
    ...request,
    status: nextStatus,
    history: [...request.history, { status: nextStatus, at, note }],
  }
}

export function releaseRescueTeam(teams: RescueTeam[], requestId: string): RescueTeam[] {
  return teams.map((team) =>
    team.assignedRequestId === requestId
      ? { ...team, availability: 'AVAILABLE', assignedRequestId: null }
      : team,
  )
}
