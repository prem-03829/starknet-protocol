export type PopulationRegion = 'PANVEL' | 'NAVI MUMBAI'
export type PopulationThreatSeverity = 'NOMINAL' | 'ELEVATED' | 'HIGH' | 'CRITICAL'
export type EvacuationOperationStatus = 'PLANNED' | 'IN_PROGRESS' | 'PAUSED' | 'COMPLETED'

export interface PopulationLocalitySeed {
  id: string
  locality: string
  region: PopulationRegion
  referenceShelterId: string
  estimatedPopulation: number
  estimatedAreaKm2: number
  evacuationShare: number
  isSimulated: true
}

export interface PopulationLocalityStats extends PopulationLocalitySeed {
  lat: number
  lng: number
  boundaryRadiusMeters: number
  estimatedDensityPerKm2: number
  affectedPopulation: number
  peopleRequiringEvacuation: number
  peopleCurrentlyEvacuating: number
  peopleSafelyAccommodated: number
  peopleAwaitingAssistance: number
  remainingEvacuationCount: number
  threatSeverity: PopulationThreatSeverity
  affectedByThreats: string[]
  highPriority: boolean
}

export interface EvacuationOperation {
  id: string
  localityId: string
  locality: string
  destinationShelterId: string
  targetEvacuees: number
  evacuatedCount: number
  remainingCount: number
  status: EvacuationOperationStatus
  createdAt: string
  isSimulated: true
}

export const POPULATION_LOCALITY_DEMO_DATA: PopulationLocalitySeed[] = [
  {
    id: 'panvel',
    locality: 'Panvel',
    region: 'PANVEL',
    referenceShelterId: 'panvel-old-01',
    estimatedPopulation: 85000,
    estimatedAreaKm2: 8.5,
    evacuationShare: 0.52,
    isSimulated: true,
  },
  {
    id: 'new-panvel',
    locality: 'New Panvel',
    region: 'PANVEL',
    referenceShelterId: 'panvel-new-01',
    estimatedPopulation: 145000,
    estimatedAreaKm2: 9.2,
    evacuationShare: 0.56,
    isSimulated: true,
  },
  {
    id: 'kamothe',
    locality: 'Kamothe',
    region: 'PANVEL',
    referenceShelterId: 'panvel-kamothe-01',
    estimatedPopulation: 125000,
    estimatedAreaKm2: 5.8,
    evacuationShare: 0.48,
    isSimulated: true,
  },
  {
    id: 'kalamboli',
    locality: 'Kalamboli',
    region: 'PANVEL',
    referenceShelterId: 'panvel-kalamboli-01',
    estimatedPopulation: 110000,
    estimatedAreaKm2: 7.5,
    evacuationShare: 0.5,
    isSimulated: true,
  },
  {
    id: 'khandeshwar',
    locality: 'Khandeshwar',
    region: 'PANVEL',
    referenceShelterId: 'panvel-khandeshwar-01',
    estimatedPopulation: 65000,
    estimatedAreaKm2: 3.8,
    evacuationShare: 0.46,
    isSimulated: true,
  },
  {
    id: 'kharghar',
    locality: 'Kharghar',
    region: 'NAVI MUMBAI',
    referenceShelterId: 'navi-kharghar-01',
    estimatedPopulation: 130000,
    estimatedAreaKm2: 16.8,
    evacuationShare: 0.43,
    isSimulated: true,
  },
  {
    id: 'cbd-belapur',
    locality: 'CBD Belapur',
    region: 'NAVI MUMBAI',
    referenceShelterId: 'navi-belapur-01',
    estimatedPopulation: 80000,
    estimatedAreaKm2: 5.6,
    evacuationShare: 0.55,
    isSimulated: true,
  },
  {
    id: 'nerul',
    locality: 'Nerul',
    region: 'NAVI MUMBAI',
    referenceShelterId: 'navi-nerul-01',
    estimatedPopulation: 160000,
    estimatedAreaKm2: 9.8,
    evacuationShare: 0.42,
    isSimulated: true,
  },
  {
    id: 'seawoods',
    locality: 'Seawoods',
    region: 'NAVI MUMBAI',
    referenceShelterId: 'navi-seawoods-01',
    estimatedPopulation: 95000,
    estimatedAreaKm2: 6.4,
    evacuationShare: 0.45,
    isSimulated: true,
  },
  {
    id: 'juinagar',
    locality: 'Juinagar',
    region: 'NAVI MUMBAI',
    referenceShelterId: 'navi-juinagar-01',
    estimatedPopulation: 55000,
    estimatedAreaKm2: 3.3,
    evacuationShare: 0.44,
    isSimulated: true,
  },
  {
    id: 'sanpada',
    locality: 'Sanpada',
    region: 'NAVI MUMBAI',
    referenceShelterId: 'navi-sanpada-01',
    estimatedPopulation: 75000,
    estimatedAreaKm2: 4.1,
    evacuationShare: 0.44,
    isSimulated: true,
  },
  {
    id: 'vashi',
    locality: 'Vashi',
    region: 'NAVI MUMBAI',
    referenceShelterId: 'navi-vashi-01',
    estimatedPopulation: 140000,
    estimatedAreaKm2: 8.1,
    evacuationShare: 0.5,
    isSimulated: true,
  },
  {
    id: 'taloja',
    locality: 'Taloja',
    region: 'NAVI MUMBAI',
    referenceShelterId: 'navi-taloja-01',
    estimatedPopulation: 130000,
    estimatedAreaKm2: 22,
    evacuationShare: 0.58,
    isSimulated: true,
  },
]
