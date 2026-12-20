export type SosCategory = 'MEDICAL' | 'TRAPPED' | 'FOOD & WATER' | 'EVACUATION' | 'OTHER'
export type SosSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'
export type SosStatus =
  | 'RECEIVED'
  | 'ACKNOWLEDGED'
  | 'TEAM DISPATCHED'
  | 'RESCUE IN PROGRESS'
  | 'RESOLVED'
export type SosLocationSource = 'GPS' | 'MAP' | 'DEMO'

export interface SosHistoryEntry {
  status: SosStatus
  at: string
  note: string
}

export interface SosRequest {
  id: string
  caller: string
  category: SosCategory
  severity: SosSeverity
  description: string
  lat: number
  lng: number
  locationSource: SosLocationSource
  createdAt: string
  status: SosStatus
  history: SosHistoryEntry[]
  assignedTeamId: string | null
  isSimulated: true
  activateAtPhase?: number
}

export type RescueCapability = 'MEDICAL' | 'EXTRACTION' | 'SUPPLIES' | 'GENERAL RESCUE'
export type RescueTeamAvailability = 'AVAILABLE' | 'ASSIGNED'
export type RescueTeamRegion = 'PANVEL' | 'NAVI MUMBAI'

export interface RescueTeam {
  id: string
  name: string
  region: RescueTeamRegion
  locality: string
  lat: number
  lng: number
  capabilities: RescueCapability[]
  availability: RescueTeamAvailability
  assignedRequestId: string | null
  isSimulated: true
}

const initialRequest = (
  id: string,
  caller: string,
  category: SosCategory,
  severity: SosSeverity,
  description: string,
  lat: number,
  lng: number,
  createdAt: string,
  status: SosStatus,
  activateAtPhase = 0,
): SosRequest => {
  const history: SosHistoryEntry[] = [{ status: 'RECEIVED', at: createdAt, note: 'REQUEST RECEIVED' }]
  if (status === 'ACKNOWLEDGED') {
    history.push({ status, at: createdAt, note: 'DEMO DISPATCH DESK ACKNOWLEDGED REQUEST' })
  }
  return {
    id,
    caller,
    category,
    severity,
    description,
    lat,
    lng,
    locationSource: 'DEMO',
    createdAt,
    status,
    history,
    assignedTeamId: null,
    isSimulated: true,
    activateAtPhase,
  }
}

export const INITIAL_SOS_REQUESTS: SosRequest[] = [
  initialRequest(
    'sos-101',
    'CIVILIAN GROUP — OLD PANVEL',
    'EVACUATION',
    'CRITICAL',
    'Power interruption reported near the market. Requesting an evacuation route.',
    18.9905,
    73.1099,
    '2026-12-20T14:00:00.000Z',
    'ACKNOWLEDGED',
  ),
  initialRequest(
    'sos-102',
    'MEDICAL TEAM — KAMOTHE',
    'MEDICAL',
    'HIGH',
    'Medical assistance requested near the Kamothe node.',
    19.0182,
    73.0953,
    '2026-12-20T13:57:00.000Z',
    'RECEIVED',
  ),
  initialRequest(
    'sos-103',
    'TRANSIT OPS — VASHI',
    'TRAPPED',
    'CRITICAL',
    'People sheltering near the Vashi transport corridor; extraction support requested.',
    19.0781,
    72.9969,
    '2026-12-20T13:52:00.000Z',
    'RECEIVED',
    2,
  ),
]

export const INITIAL_RESCUE_TEAMS: RescueTeam[] = [
  {
    id: 'rescue-panvel-01',
    name: 'AEGIS DEMO UNIT — PANVEL 01',
    region: 'PANVEL',
    locality: 'Old Panvel',
    lat: 18.9887,
    lng: 73.1086,
    capabilities: ['GENERAL RESCUE', 'SUPPLIES'],
    availability: 'AVAILABLE',
    assignedRequestId: null,
    isSimulated: true,
  },
  {
    id: 'rescue-new-panvel-01',
    name: 'AEGIS DEMO UNIT — NEW PANVEL 01',
    region: 'PANVEL',
    locality: 'New Panvel',
    lat: 18.9934,
    lng: 73.1157,
    capabilities: ['MEDICAL', 'GENERAL RESCUE'],
    availability: 'AVAILABLE',
    assignedRequestId: null,
    isSimulated: true,
  },
  {
    id: 'rescue-sector16-medical',
    name: 'AEGIS DEMO UNIT — SECTOR 16 MEDICAL',
    region: 'PANVEL',
    locality: 'Pillai College / Sector 16',
    lat: 18.9929,
    lng: 73.131,
    capabilities: ['MEDICAL', 'GENERAL RESCUE'],
    availability: 'AVAILABLE',
    assignedRequestId: null,
    isSimulated: true,
  },
  {
    id: 'rescue-kamothe-01',
    name: 'AEGIS DEMO UNIT — KAMOTHE 01',
    region: 'PANVEL',
    locality: 'Kamothe',
    lat: 19.0161,
    lng: 73.0968,
    capabilities: ['MEDICAL', 'EXTRACTION'],
    availability: 'AVAILABLE',
    assignedRequestId: null,
    isSimulated: true,
  },
  {
    id: 'rescue-kalamboli-01',
    name: 'AEGIS DEMO UNIT — KALAMBOLI 01',
    region: 'PANVEL',
    locality: 'Kalamboli',
    lat: 19.0344,
    lng: 73.1014,
    capabilities: ['SUPPLIES', 'GENERAL RESCUE'],
    availability: 'AVAILABLE',
    assignedRequestId: null,
    isSimulated: true,
  },
  {
    id: 'rescue-kharghar-medical',
    name: 'AEGIS DEMO UNIT — KHARGHAR MEDICAL',
    region: 'NAVI MUMBAI',
    locality: 'Kharghar',
    lat: 19.0472,
    lng: 73.0698,
    capabilities: ['MEDICAL', 'SUPPLIES'],
    availability: 'AVAILABLE',
    assignedRequestId: null,
    isSimulated: true,
  },
  {
    id: 'rescue-kharghar-extraction',
    name: 'AEGIS DEMO UNIT — KHARGHAR EXTRACTION',
    region: 'NAVI MUMBAI',
    locality: 'Kharghar',
    lat: 19.0359,
    lng: 73.0662,
    capabilities: ['EXTRACTION', 'GENERAL RESCUE'],
    availability: 'AVAILABLE',
    assignedRequestId: null,
    isSimulated: true,
  },
  {
    id: 'rescue-belapur-01',
    name: 'AEGIS DEMO UNIT — BELAPUR 01',
    region: 'NAVI MUMBAI',
    locality: 'CBD Belapur',
    lat: 19.0176,
    lng: 73.0396,
    capabilities: ['MEDICAL', 'SUPPLIES'],
    availability: 'AVAILABLE',
    assignedRequestId: null,
    isSimulated: true,
  },
  {
    id: 'rescue-nerul-01',
    name: 'AEGIS DEMO UNIT — NERUL 01',
    region: 'NAVI MUMBAI',
    locality: 'Nerul',
    lat: 19.0333,
    lng: 73.0171,
    capabilities: ['EXTRACTION', 'GENERAL RESCUE'],
    availability: 'AVAILABLE',
    assignedRequestId: null,
    isSimulated: true,
  },
  {
    id: 'rescue-seawoods-01',
    name: 'AEGIS DEMO UNIT — SEAWOODS 01',
    region: 'NAVI MUMBAI',
    locality: 'Seawoods',
    lat: 19.0218,
    lng: 73.0198,
    capabilities: ['MEDICAL', 'GENERAL RESCUE'],
    availability: 'AVAILABLE',
    assignedRequestId: null,
    isSimulated: true,
  },
  {
    id: 'rescue-vashi-01',
    name: 'AEGIS DEMO UNIT — VASHI 01',
    region: 'NAVI MUMBAI',
    locality: 'Vashi',
    lat: 19.0767,
    lng: 72.9982,
    capabilities: ['SUPPLIES', 'GENERAL RESCUE'],
    availability: 'AVAILABLE',
    assignedRequestId: null,
    isSimulated: true,
  },
  {
    id: 'rescue-taloja-01',
    name: 'AEGIS DEMO UNIT — TALOJA 01',
    region: 'NAVI MUMBAI',
    locality: 'Taloja',
    lat: 19.0804,
    lng: 73.1052,
    capabilities: ['EXTRACTION', 'SUPPLIES'],
    availability: 'AVAILABLE',
    assignedRequestId: null,
    isSimulated: true,
  },
]

export const PILLAI_DEMO_COORDINATES: [number, number] = [18.9899452, 73.1287603]
