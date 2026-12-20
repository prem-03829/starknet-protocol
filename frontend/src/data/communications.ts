export type BroadcastSeverity = 'INFO' | 'WARNING' | 'CRITICAL'
export type BroadcastCategory =
  | 'THREAT'
  | 'EVACUATION'
  | 'SHELTER'
  | 'ROAD'
  | 'RESCUE'
  | 'GENERAL'
export type BroadcastSource = 'SYSTEM' | 'AUTHORITY' | 'SURVIVOR'
export type BroadcastScopeLevel = 'GLOBAL' | 'REGIONAL' | 'LOCALITY'

export interface BroadcastScope {
  level: BroadcastScopeLevel
  region: string | null
  locality?: string
}

export interface EmergencyBroadcast {
  id: string
  title: string
  message: string
  severity: BroadcastSeverity
  category: BroadcastCategory
  scope: BroadcastScope
  createdAt: string
  expiresAt?: string
  source: BroadcastSource
  readAt?: string
  acknowledgedAt?: string
  dedupeKey?: string
  isSimulated: true
}

export type SurvivorMessageCategory =
  | 'MEDICAL'
  | 'FOOD'
  | 'WATER'
  | 'EVACUATION'
  | 'INFORMATION'
  | 'OTHER'

export interface SurvivorMessage {
  id: string
  localityId: string
  locality: string
  category: SurvivorMessageCategory
  message: string
  createdAt: string
  reportedAt?: string
  isSimulated: true
}

export interface ManualBroadcastInput {
  title: string
  message: string
  severity: BroadcastSeverity
  category: BroadcastCategory
  scope: BroadcastScope
  expiresInMinutes: number | null
}

export type EmergencyBroadcastInput = Omit<
  EmergencyBroadcast,
  'id' | 'createdAt' | 'expiresAt' | 'isSimulated'
> & {
  expiresInMinutes?: number | null
  createdAt?: string
}

export interface NewSurvivorMessage {
  localityId: string
  locality: string
  category: SurvivorMessageCategory
  message: string
}

let idSequence = 0

export function createCommunicationsId(prefix: 'broadcast' | 'survivor'): string {
  idSequence += 1
  return `${prefix}-${Date.now().toString(36)}-${idSequence.toString(36)}`
}

export function createEmergencyBroadcast(
  input: EmergencyBroadcastInput,
): EmergencyBroadcast {
  const createdAt = input.createdAt ?? new Date().toISOString()
  const expiresAt =
    input.expiresInMinutes && input.expiresInMinutes > 0
      ? new Date(new Date(createdAt).getTime() + input.expiresInMinutes * 60_000).toISOString()
      : undefined

  return {
    id: createCommunicationsId('broadcast'),
    title: input.title.trim(),
    message: input.message.trim(),
    severity: input.severity,
    category: input.category,
    scope: input.scope,
    createdAt,
    ...(expiresAt ? { expiresAt } : {}),
    source: input.source,
    ...(input.dedupeKey ? { dedupeKey: input.dedupeKey } : {}),
    isSimulated: true,
  }
}

export function createSurvivorMessage(
  input: NewSurvivorMessage,
  existingMessages: SurvivorMessage[],
): SurvivorMessage | null {
  const normalizedMessage = input.message.trim().toLocaleLowerCase()
  const duplicate = existingMessages.some(
    (message) =>
      message.localityId === input.localityId &&
      message.category === input.category &&
      message.message.trim().toLocaleLowerCase() === normalizedMessage,
  )
  if (duplicate) return null

  return {
    id: createCommunicationsId('survivor'),
    localityId: input.localityId,
    locality: input.locality,
    category: input.category,
    message: input.message.trim(),
    createdAt: new Date().toISOString(),
    isSimulated: true,
  }
}

export function isBroadcastExpired(
  broadcast: EmergencyBroadcast,
  now: number = Date.now(),
): boolean {
  return broadcast.expiresAt !== undefined && new Date(broadcast.expiresAt).getTime() <= now
}
