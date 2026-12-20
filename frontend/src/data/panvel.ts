export type LocationCategory =
  | 'EDUCATION'
  | 'TRANSPORT'
  | 'HOSPITALS'
  | 'EMERGENCY SERVICES'
  | 'SAFE ZONES'
  | 'SHELTERS'
  | 'LANDMARKS'

export interface CatalogLocation {
  id: string
  name: string
  locality: string
  category: LocationCategory
  lat: number
  lng: number
  isSimulated: boolean
  address: string
  keywords: string[]
  capacity?: number
  baseOccupancy?: number
  shieldTier?: string
}

/**
 * Real Panvel / New Panvel locations geocoded via OpenStreetMap Nominatim,
 * plus clearly labeled SIMULATED A.E.G.I.S. emergency shelters & safe zones.
 * Real hospitals are NEVER classified as verified A.E.G.I.S. shelters.
 */
export const PANVEL_LOCATIONS: CatalogLocation[] = [
  {
    id: 'panvel-pillai',
    name: 'Pillai College of Engineering',
    locality: 'Sector 16, New Panvel East',
    category: 'EDUCATION',
    lat: 18.9899452,
    lng: 73.1287603,
    isSimulated: false,
    address: 'Dr. K. M. Vasudevan Pillai Campus, Vijay Marg, Sector 16, New Panvel East',
    keywords: ['pce', 'pillai', 'engineering', 'college', 'sector 16', 'new panvel'],
  },
  {
    id: 'panvel-railway',
    name: 'Panvel Railway Station',
    locality: 'Sector 18A, New Panvel',
    category: 'TRANSPORT',
    lat: 18.9891659,
    lng: 73.1212219,
    isSimulated: false,
    address: 'Panvel Station Road, Sector 18A, New Panvel',
    keywords: ['railway', 'station', 'train', 'junction', 'sector 18a', 'panvel'],
  },
  {
    id: 'panvel-lifeline',
    name: 'Lifeline Hospital',
    locality: 'Old Panvel',
    category: 'HOSPITALS',
    lat: 19.0141503,
    lng: 73.0936979,
    isSimulated: false,
    address: 'Criticare Lifeline Hospital, Maitri Street, Old Panvel',
    keywords: ['lifeline', 'criticare', 'hospital', 'old panvel', 'medical'],
  },
  {
    id: 'panvel-mgm',
    name: 'MGM Hospital, Kamothe',
    locality: 'Kamothe / NH48',
    category: 'HOSPITALS',
    lat: 19.0178334,
    lng: 73.1043309,
    isSimulated: false,
    address: 'Mahatma Gandhi Mission Hospital, NH48, Kamothe / Kalamboli Circle',
    keywords: ['mgm', 'mahatma gandhi', 'hospital', 'kamothe', 'kalamboli'],
  },
  {
    id: 'panvel-ashtvinayak',
    name: 'Ashtvinayak Hospital',
    locality: 'Khanda Colony, New Panvel',
    category: 'HOSPITALS',
    lat: 19.0104756,
    lng: 73.1097476,
    isSimulated: false,
    address: 'Ashtvinayak Hospital, Ganesh Plaza Road, Khanda Colony, New Panvel',
    keywords: ['ashtvinayak', 'ashtavinayak', 'hospital', 'khanda colony', 'new panvel'],
  },
  {
    id: 'panvel-unnati',
    name: 'Unnati Hospital and ICU',
    locality: 'Old Panvel',
    category: 'HOSPITALS',
    lat: 18.986793,
    lng: 73.1123042,
    isSimulated: false,
    address: 'Unnati Hospital and ICU, MTNL Road, Old Panvel',
    keywords: ['unnati', 'icu', 'hospital', 'old panvel', 'mtnl'],
  },
  {
    id: 'panvel-orion-mall',
    name: 'Orion Mall, Panvel',
    locality: 'New Panvel',
    category: 'LANDMARKS',
    lat: 18.9934024,
    lng: 73.1156871,
    isSimulated: false,
    address: 'Orion Mall, New Panvel, Navi Mumbai',
    keywords: ['orion', 'mall', 'landmark', 'new panvel'],
  },
  {
    id: 'panvel-sim-safe-16',
    name: 'Sector 16 Open Assembly Zone',
    locality: 'New Panvel (SIMULATED)',
    category: 'SAFE ZONES',
    lat: 19.0091275,
    lng: 73.1186118,
    isSimulated: true,
    address: 'Simulated Civil Defense Safe Zone — Sector 16 Perimeter',
    keywords: ['safe zone', 'assembly', 'sector 16', 'simulated'],
  },
]
