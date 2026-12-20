import { BRAND_ASSETS, CHARACTER_ASSETS } from './assets'
import { SHELTER_SITES } from './shelters'

export { SHELTER_SITES }
export type { ShelterSite } from './shelters'

export type Severity = 'CRITICAL' | 'HIGH' | 'ELEVATED' | 'NOMINAL'

export type VerificationStatus = 'VERIFIED' | 'UNVERIFIED'

export type MapLayerKey =
  | 'threats'
  | 'unverified'
  | 'shelters'
  | 'safeZones'
  | 'avengers'
  | 'roads'
  | 'routes'
  | 'sos'
  | 'population'

export interface ThreatNode {
  id: string
  name: string
  region: string
  lat: number
  lng: number
  severity: Severity
  verification: VerificationStatus
  energySignature: string
  threatIndex: number
  anomalyType: string
  summary: string
  lastDetected: string
  assignedTeam: string
  radiusMeters: number
  isOrigin?: boolean
  activateAtPhase?: number
}

export interface SafeZone {
  id: string
  name: string
  lat: number
  lng: number
  radiusMeters: number
  agency: string
  notes: string
}

export interface RoadHazard {
  id: string
  name: string
  coordinates: [number, number][]
  status: 'OPEN' | 'CAUTION' | 'BLOCKED'
  closeAtPhase: number
  reason: string
}

export interface EvacLocation {
  id: string
  name: string
  lat: number
  lng: number
  kind: 'origin' | 'shelter'
}

export interface EvacRoute {
  id: string
  fromId: string
  toId: string
  label: string
  mode: 'PRIMARY' | 'ALTERNATIVE'
  distanceKm: number
  etaMin: number
  coordinates: [number, number][]
  compromisedAtPhase: number
  safetyNote: string
}

export interface AvengerUnit {
  id: string
  codename: string
  realName: string
  assetKey: keyof typeof CHARACTER_ASSETS
  role: string
  status: 'DEPLOYED' | 'STANDBY' | 'INTERCEPTING'
  sector: string
  lat: number
  lng: number
  readiness: number
  specialty: string
  callsign: string
}

export interface IntelDossier {
  id: string
  code: string
  title: string
  classification: string
  subject: string
  asset: (typeof CHARACTER_ASSETS)[string]
  accent: 'cyan' | 'emerald' | 'amber'
  summary: string
  metrics: { label: string; value: string }[]
  findings: string[]
}

export interface DoomPhase {
  id: number
  code: string
  label: string
  threatLevel: string
  gridIntegrity: number
  riftEnergy: number
  sectorsBreached: number
  description: string
  fridayAlert: string
  intensity: number
}

export const MAP_PRESETS = [
  { id: 'panvel', label: 'PANVEL', center: [18.998, 73.112] as [number, number], zoom: 13 },
  { id: 'london', label: 'LONDON', center: [51.505, -0.09] as [number, number], zoom: 12 },
  { id: 'nyc', label: 'NEW YORK', center: [40.752, -73.98] as [number, number], zoom: 12 },
  { id: 'latveria', label: 'LATVERIA', center: [46.8, 21.4] as [number, number], zoom: 7 },
  { id: 'global', label: 'GLOBAL', center: [36.0, 12.0] as [number, number], zoom: 3 },
]

export const THREAT_NODES: ThreatNode[] = [
  {
    id: 'greenwich-sanctum',
    name: 'Greenwich Sanctum Rift',
    region: 'Greenwich, London',
    lat: 51.4826,
    lng: -0.0077,
    severity: 'HIGH',
    verification: 'VERIFIED',
    energySignature: '22.6 TW // Eldritch Surge',
    threatIndex: 74,
    anomalyType: 'Mystic Seal Fracture',
    summary:
      'Localized arcane discharge detected near the Prime Meridian. Doctor Strange reinforcing perimeter wards; avoid A2 approach.',
    lastDetected: '00:28s ago',
    assignedTeam: 'Doctor Strange',
    radiusMeters: 1250,
    activateAtPhase: 0,
  },
  {
    id: 'westminster-anomaly',
    name: 'Thames Grid Interference',
    region: 'Westminster, London',
    lat: 51.5007,
    lng: -0.1246,
    severity: 'ELEVATED',
    verification: 'VERIFIED',
    energySignature: '14.2 TW // Arc-Grid Echo',
    threatIndex: 58,
    anomalyType: 'Signal Jamming Node',
    summary:
      'Encrypted Latverian packets disrupting emergency traffic signals along Westminster Bridge. Stark drones deployed overhead.',
    lastDetected: '00:52s ago',
    assignedTeam: 'Iron Man',
    radiusMeters: 950,
    activateAtPhase: 1,
  },
  {
    id: 'docklands-surge',
    name: 'Docklands Temporal Breach',
    region: 'Canary Wharf, London',
    lat: 51.5045,
    lng: -0.0235,
    severity: 'CRITICAL',
    verification: 'VERIFIED',
    energySignature: '39.4 TW // Chronal Spike',
    threatIndex: 86,
    anomalyType: 'Micro-Incursion Rift',
    summary:
      'Secondary rift corridor detected over Isle of Dogs. Automated barricades engaging across river crossings.',
    lastDetected: 'LIVE',
    assignedTeam: 'Thor',
    radiusMeters: 1100,
    activateAtPhase: 2,
  },
  {
    id: 'latveria',
    name: 'Doomstadt Citadel',
    region: 'Latveria, Eastern Europe',
    lat: 46.8,
    lng: 21.4,
    severity: 'CRITICAL',
    verification: 'VERIFIED',
    energySignature: '94.8 TW // Arcane-Tachyon',
    threatIndex: 98,
    anomalyType: 'Sovereign Reality Anchor',
    summary:
      'Primary harmonic beacon emitting synchronized chronal pulses. Orbital shielding deflecting Stark satellites above 40,000m.',
    lastDetected: 'LIVE // 00:02s ago',
    assignedTeam: 'Omega Strike Protocol',
    radiusMeters: 120000,
    isOrigin: true,
    activateAtPhase: 0,
  },
  {
    id: 'nyc',
    name: 'Avengers Tower',
    region: 'Manhattan, New York',
    lat: 40.7527,
    lng: -73.9772,
    severity: 'HIGH',
    verification: 'VERIFIED',
    energySignature: '31.4 TW // Arc-Grid Echo',
    threatIndex: 76,
    anomalyType: 'Grid Interference Probe',
    summary:
      'Unregistered decryption packets probing Stark global defense relays. F.R.I.D.A.Y. rerouting fire-control to backup cores.',
    lastDetected: '00:18s ago',
    assignedTeam: 'Iron Man',
    radiusMeters: 3800,
    activateAtPhase: 0,
  },
  {
    id: 'wakanda',
    name: 'Birnin Zana',
    region: 'Wakanda, East Africa',
    lat: 2.3,
    lng: 34.8,
    severity: 'ELEVATED',
    verification: 'VERIFIED',
    energySignature: '18.2 TW // Vibranium Resonance',
    threatIndex: 62,
    anomalyType: 'Atmospheric Shield Ping',
    summary:
      'Sympathetic resonance detected inside outer dome lattice. Coordinating counter-harmonic dampening field.',
    lastDetected: '01:04s ago',
    assignedTeam: 'Black Widow',
    radiusMeters: 85000,
    activateAtPhase: 0,
  },
  {
    id: 'tokyo',
    name: 'Koto Arc Relay',
    region: 'Tokyo, East Asia',
    lat: 35.6762,
    lng: 139.6503,
    severity: 'HIGH',
    verification: 'VERIFIED',
    energySignature: '27.9 TW // Sub-Orbital Drift',
    threatIndex: 74,
    anomalyType: 'Temporal Micro-Rift',
    summary:
      'Localized chronal distortion briefly duplicated telemetry frames across Pacific submarine cables.',
    lastDetected: '00:41s ago',
    assignedTeam: 'Captain America',
    radiusMeters: 7000,
    activateAtPhase: 1,
  },
  {
    id: 'camden-rumor',
    name: 'Unverified Drone Sighting',
    region: 'Camden Lock, London',
    lat: 51.5413,
    lng: -0.1462,
    severity: 'ELEVATED',
    verification: 'UNVERIFIED',
    energySignature: 'Unconfirmed // Acoustic Lead',
    threatIndex: 44,
    anomalyType: 'Civilian Sighting Report',
    summary:
      'Multiple civilian reports of metallic green-eyed drones hovering above canal basin. Awaiting Stark orbital confirmation.',
    lastDetected: '04:12s ago',
    assignedTeam: 'Spider-Man (Recon)',
    radiusMeters: 650,
    activateAtPhase: 0,
  },
  {
    id: 'heathrow-rumor',
    name: 'Radar Ghost Return',
    region: 'Heathrow Corridor, West London',
    lat: 51.47,
    lng: -0.4543,
    severity: 'ELEVATED',
    verification: 'UNVERIFIED',
    energySignature: 'Unconfirmed // RF Echo',
    threatIndex: 49,
    anomalyType: 'Unverified Airspace Ping',
    summary:
      'Transient stealth signature flagged by ATC secondary radar. Could be Latverian recon glider or atmospheric ghosting.',
    lastDetected: '06:05s ago',
    assignedTeam: 'F.R.I.D.A.Y. Tracking',
    radiusMeters: 1400,
    activateAtPhase: 0,
  },
  {
    id: 'sim-panvel-signal-interference',
    name: '[SIMULATED] Panvel Signal Interference',
    region: 'Kamothe / Panvel',
    lat: 19.0168,
    lng: 73.0982,
    severity: 'ELEVATED',
    verification: 'UNVERIFIED',
    energySignature: 'SIMULATED // Localized RF Echo',
    threatIndex: 42,
    anomalyType: 'Demonstration Threat Zone',
    summary: 'SIMULATED demo threat used to assess shelter recommendation exposure.',
    lastDetected: 'SIMULATED',
    assignedTeam: 'F.R.I.D.A.Y. Demo Monitor',
    radiusMeters: 680,
    activateAtPhase: 0,
  },
  {
    id: 'sim-new-panvel-threat-front',
    name: '[SIMULATED] New Panvel Threat Front',
    region: 'New Panvel',
    lat: 18.9934,
    lng: 73.1157,
    severity: 'HIGH',
    verification: 'UNVERIFIED',
    energySignature: 'SIMULATED // Phase-Linked Population Demo',
    threatIndex: 58,
    anomalyType: 'Demonstration Threat Zone',
    summary: 'SIMULATED New Panvel threat front for reproducible population and evacuation coordination.',
    lastDetected: 'SIMULATED',
    assignedTeam: 'F.R.I.D.A.Y. Demo Monitor',
    radiusMeters: 900,
    activateAtPhase: 1,
  },
  {
    id: 'sim-navi-mumbai-threat-pulse',
    name: '[SIMULATED] Belapur Threat Pulse',
    region: 'CBD Belapur / Navi Mumbai',
    lat: 19.0176,
    lng: 73.0403,
    severity: 'HIGH',
    verification: 'UNVERIFIED',
    energySignature: 'SIMULATED // Phase-Linked Pulse',
    threatIndex: 61,
    anomalyType: 'Demonstration Threat Zone',
    summary: 'SIMULATED phase-linked demo threat; no real-world hazard is represented.',
    lastDetected: 'SIMULATED',
    assignedTeam: 'F.R.I.D.A.Y. Demo Monitor',
    radiusMeters: 780,
    activateAtPhase: 1,
  },
]

export const SAFE_ZONES: SafeZone[] = [
  {
    id: 'safe-hyde-park',
    name: 'Hyde Park Assembly Zone',
    lat: 51.5073,
    lng: -0.1657,
    radiusMeters: 900,
    agency: 'Stark Relief / Avengers Liaison',
    notes: 'Open-air extraction marshalling zone with active perimeter sensors.',
  },
  {
    id: 'safe-regents-park',
    name: "Regent's Park Safe Corridor",
    lat: 51.5313,
    lng: -0.157,
    radiusMeters: 780,
    agency: 'A.E.G.I.S. Civil Defense',
    notes: 'Low arcane interference; recommended staging point for north-bound evacuees.',
  },
]

export const ROAD_HAZARDS: RoadHazard[] = [
  {
    id: 'road-westminster',
    name: 'Westminster Bridge (A302)',
    coordinates: [
      [51.501, -0.125],
      [51.5008, -0.117],
    ],
    status: 'CAUTION',
    closeAtPhase: 1,
    reason: 'EMP interference affecting bridge lighting & traffic signals.',
  },
  {
    id: 'road-a2-greenwich',
    name: 'A2 Greenwich Approach',
    coordinates: [
      [51.484, -0.029],
      [51.479, -0.008],
      [51.476, 0.015],
    ],
    status: 'BLOCKED',
    closeAtPhase: 0,
    reason: 'Sanctum perimeter containment cordon active.',
  },
  {
    id: 'road-blackwall',
    name: 'Blackwall Tunnel Corridor (A102)',
    coordinates: [
      [51.494, 0.004],
      [51.512, 0.001],
    ],
    status: 'CAUTION',
    closeAtPhase: 2,
    reason: 'Chronal shear spike near Docklands — tunnel doors lock at Phase 02.',
  },
  {
    id: 'road-embankment',
    name: 'Victoria Embankment (A3211)',
    coordinates: [
      [51.502, -0.123],
      [51.509, -0.114],
      [51.511, -0.092],
    ],
    status: 'OPEN',
    closeAtPhase: 3,
    reason: 'Heavy debris from aerial intercept debris corridor.',
  },
  {
    id: 'sim-road-kamothe',
    name: '[SIMULATED] Kamothe Connector',
    coordinates: [
      [19.0148, 73.093],
      [19.0195, 73.1004],
    ],
    status: 'CAUTION',
    closeAtPhase: 2,
    reason: 'SIMULATED demo road advisory; no real road closure is represented.',
  },
  {
    id: 'sim-road-belapur',
    name: '[SIMULATED] Belapur Approach',
    coordinates: [
      [19.0134, 73.0368],
      [19.0203, 73.0441],
    ],
    status: 'OPEN',
    closeAtPhase: 1,
    reason: 'SIMULATED phase-linked demo road status; verify real road conditions independently.',
  },
]

export const EVAC_ORIGINS: EvacLocation[] = [
  { id: 'orig-city', name: 'Bank / City of London', lat: 51.5133, lng: -0.0889, kind: 'origin' },
  { id: 'orig-greenwich', name: 'Greenwich Town Centre', lat: 51.4816, lng: -0.0105, kind: 'origin' },
  { id: 'orig-soho', name: 'Soho / Piccadilly', lat: 51.5101, lng: -0.1342, kind: 'origin' },
]

export const EVAC_ROUTES: EvacRoute[] = [
  {
    id: 'route-city-kx-primary',
    fromId: 'orig-city',
    toId: 'shelter-kings-cross',
    label: 'Farringdon Road Express',
    mode: 'PRIMARY',
    distanceKm: 3.1,
    etaMin: 11,
    coordinates: [
      [51.5133, -0.0889],
      [51.5186, -0.1012],
      [51.5238, -0.1098],
      [51.5308, -0.1238],
    ],
    compromisedAtPhase: 3,
    safetyNote: 'Clear north-west corridor monitored by Stark drones.',
  },
  {
    id: 'route-city-kx-alt',
    fromId: 'orig-city',
    toId: 'shelter-kings-cross',
    label: 'City Road Outer Bypass',
    mode: 'ALTERNATIVE',
    distanceKm: 3.8,
    etaMin: 15,
    coordinates: [
      [51.5133, -0.0889],
      [51.5228, -0.0852],
      [51.5318, -0.0989],
      [51.5322, -0.114],
      [51.5308, -0.1238],
    ],
    compromisedAtPhase: 5,
    safetyNote: 'Longer bypass avoiding central Thames grid interference.',
  },
  {
    id: 'route-greenwich-stratford-primary',
    fromId: 'orig-greenwich',
    toId: 'shelter-olympic',
    label: 'Blackwall Tunnel Direct',
    mode: 'PRIMARY',
    distanceKm: 6.4,
    etaMin: 16,
    coordinates: [
      [51.4816, -0.0105],
      [51.494, 0.004],
      [51.512, 0.001],
      [51.527, -0.001],
      [51.5416, -0.0033],
    ],
    compromisedAtPhase: 2,
    safetyNote: 'Direct tunnel crossing — closes automatically during Docklands surge.',
  },
  {
    id: 'route-greenwich-stratford-alt',
    fromId: 'orig-greenwich',
    toId: 'shelter-olympic',
    label: 'DLR / Woolwich High Corridor',
    mode: 'ALTERNATIVE',
    distanceKm: 9.2,
    etaMin: 24,
    coordinates: [
      [51.4816, -0.0105],
      [51.491, 0.025],
      [51.503, 0.048],
      [51.526, 0.024],
      [51.5416, -0.0033],
    ],
    compromisedAtPhase: 5,
    safetyNote: 'Avoids Blackwall Tunnel & Isle of Dogs rift perimeter.',
  },
  {
    id: 'route-soho-battersea-primary',
    fromId: 'orig-soho',
    toId: 'shelter-battersea',
    label: 'Victoria — Chelsea Bridge',
    mode: 'PRIMARY',
    distanceKm: 4.5,
    etaMin: 14,
    coordinates: [
      [51.5101, -0.1342],
      [51.5015, -0.142],
      [51.4925, -0.1475],
      [51.4817, -0.1446],
    ],
    compromisedAtPhase: 5,
    safetyNote: 'Shielded south-west artery aligned with Hyde Park Safe Zone.',
  },
  {
    id: 'route-soho-battersea-alt',
    fromId: 'orig-soho',
    toId: 'shelter-battersea',
    label: 'Vauxhall River Loop',
    mode: 'ALTERNATIVE',
    distanceKm: 5.4,
    etaMin: 19,
    coordinates: [
      [51.5101, -0.1342],
      [51.5007, -0.1246],
      [51.486, -0.125],
      [51.4817, -0.1446],
    ],
    compromisedAtPhase: 2,
    safetyNote: 'Passes Westminster Bridge hazard zone — avoid at Phase 02+.',
  },
  {
    id: 'route-city-southbank-primary',
    fromId: 'orig-city',
    toId: 'shelter-southbank',
    label: 'Blackfriars Crossing',
    mode: 'PRIMARY',
    distanceKm: 2.3,
    etaMin: 9,
    coordinates: [
      [51.5133, -0.0889],
      [51.5112, -0.1038],
      [51.5033, -0.1147],
    ],
    compromisedAtPhase: 3,
    safetyNote: 'Short foot/vehicle link to Waterloo Vault.',
  },
]

export const AVENGERS_ROSTER: AvengerUnit[] = [
  {
    id: 'iron-man',
    codename: 'Iron Man',
    realName: 'Tony Stark',
    assetKey: 'ironMan',
    role: 'Tactical Command / Defense Grid',
    status: 'DEPLOYED',
    sector: 'Westminster, London',
    lat: 51.5065,
    lng: -0.129,
    readiness: 98,
    specialty: 'Nanotech Mk-LXXXV & Orbital AI',
    callsign: 'STARK-01',
  },
  {
    id: 'doctor-strange',
    codename: 'Doctor Strange',
    realName: 'Stephen Strange',
    assetKey: 'doctorStrange',
    role: 'Mystic Threat Countermeasures',
    status: 'INTERCEPTING',
    sector: 'Greenwich, London',
    lat: 51.481,
    lng: -0.003,
    readiness: 94,
    specialty: 'Eldritch Containment & Rift Sealing',
    callsign: 'SANCTUM-01',
  },
  {
    id: 'spider-man',
    codename: 'Spider-Man',
    realName: 'Peter Parker',
    assetKey: 'spiderMan',
    role: 'Urban Rescue & Evac Scouting',
    status: 'DEPLOYED',
    sector: 'Southbank, London',
    lat: 51.504,
    lng: -0.105,
    readiness: 95,
    specialty: 'Rapid Rescue & Corridor Recon',
    callsign: 'ARACHNID-03',
  },
  {
    id: 'captain-america',
    codename: 'Captain America',
    realName: 'Steve Rogers',
    assetKey: 'captainAmerica',
    role: 'Field Coordination & Safe Zones',
    status: 'DEPLOYED',
    sector: 'Hyde Park Safe Zone',
    lat: 51.5082,
    lng: -0.163,
    readiness: 97,
    specialty: 'Evacuation Command & Close Defense',
    callsign: 'SENTINEL-01',
  },
  {
    id: 'thor',
    codename: 'Thor',
    realName: 'Thor Odinson',
    assetKey: 'thor',
    role: 'Heavy Atmospheric Response',
    status: 'STANDBY',
    sector: 'Canary Wharf, London',
    lat: 51.509,
    lng: -0.025,
    readiness: 96,
    specialty: 'Bifrost Extract & Surge Absorption',
    callsign: 'THUNDER-01',
  },
  {
    id: 'hulk',
    codename: 'Hulk',
    realName: 'Bruce Banner',
    assetKey: 'hulk',
    role: 'Heavy Rescue & Debris Clearance',
    status: 'STANDBY',
    sector: 'Battersea Reserve',
    lat: 51.485,
    lng: -0.15,
    readiness: 99,
    specialty: 'Structural Reinforcement & Gamma Sci',
    callsign: 'TITAN-02',
  },
  {
    id: 'black-widow',
    codename: 'Black Widow',
    realName: 'Natasha Romanoff',
    assetKey: 'blackWidow',
    role: 'Intel & Comms Infiltration',
    status: 'DEPLOYED',
    sector: "King's Cross Hub",
    lat: 51.529,
    lng: -0.121,
    readiness: 96,
    specialty: 'Counter-Espionage & Shelter Security',
    callsign: 'WIDOW-07',
  },
]

export const INTEL_DOSSIERS: IntelDossier[] = [
  {
    id: 'doom',
    code: 'DOSSIER-OMEGA-001',
    title: 'Victor Von Doom',
    classification: 'EYES ONLY // OMEGA RED',
    subject: 'Primary Sovereign & Multiversal Threat',
    asset: CHARACTER_ASSETS.doom,
    accent: 'emerald',
    summary:
      'Monarch of Latveria combining peak arcane mastery with post-human cybernetic engineering. Energy signatures indicate a unified arcane-reactor array capable of hijacking global defense networks.',
    metrics: [
      { label: 'THREAT CLASS', value: 'OMEGA-MAX' },
      { label: 'INTELLECT INDEX', value: '99.4 / 100' },
      { label: 'ARCANE SIGNATURE', value: '94.8 TW' },
      { label: 'CONTAINMENT ODDS', value: '18.2%' },
    ],
    findings: [
      'Armor alloys mirror vibranium thermal dissipation while channeling emerald eldritch discharge.',
      'Autonomous Doombot relays detected masquerading as commercial LEO telecommunications nodes.',
      'A.E.G.I.S. recommends multi-vector mystic + orbital containment response.',
    ],
  },
  {
    id: 'stark',
    code: 'DOSSIER-STARK-085',
    title: 'Iron Man // Tony Stark',
    classification: 'AVENGERS COMMAND // ALPHA',
    subject: 'A.E.G.I.S. Network Architect',
    asset: CHARACTER_ASSETS.ironMan,
    accent: 'cyan',
    summary:
      'Lead strategic response asset coordinating Stark orbital satellites, urban emergency shelters, and F.R.I.D.A.Y. quantum firewalls. Counter-Doom dampening relays calibrating globally.',
    metrics: [
      { label: 'POWER CORE', value: 'RT-MARK IX' },
      { label: 'NETWORK UPLINK', value: '99.98%' },
      { label: 'SHIELD RATING', value: 'TIER-X' },
      { label: 'READY STATUS', value: 'ACTIVE' },
    ],
    findings: [
      'Emergency Avengers Initiative authorization linked directly to Stark biometric cipher.',
      'Nanotech chassis retrofitted with Sanctum-inscribed runes to resist arcane EMP bursts.',
      'Autonomous backup cores keep urban shelter life-support online during grid outages.',
    ],
  },
  {
    id: 'latveria',
    code: 'RECON-SAT-046',
    title: 'Doomstadt Citadel',
    classification: 'SATELLITE RECON // LIVE',
    subject: 'Latveria Sovereign Anomaly',
    asset: BRAND_ASSETS.latveriaRecon,
    accent: 'amber',
    summary:
      'High-altitude optical reconnaissance confirms an emerald plasma barrier enclosing the central mountain spire. Atmospheric ionization is accelerating, indicating an imminent incursion broadcast.',
    metrics: [
      { label: 'COORDINATES', value: '46.8°N 21.4°E' },
      { label: 'DOME RADIUS', value: '14.6 KM' },
      { label: 'SPIRES ONLINE', value: '4 / 4' },
      { label: 'EMP RISK', value: 'SEVERE' },
    ],
    findings: [
      'Zero civilian transponder signals inside inner perimeter since 02:14 UTC.',
      'Chronal spike signatures match theoretical multiverse bridge harmonics.',
      'Recommended intercept vector: dual orbital strike synchronized with Sanctum sealing.',
    ],
  },
]

export const DOOM_PHASES: DoomPhase[] = [
  {
    id: 0,
    code: 'PHASE 00',
    label: 'STARK GRID NOMINAL',
    threatLevel: 'ELEVATED',
    gridIntegrity: 98,
    riftEnergy: 14,
    sectorsBreached: 0,
    description: 'Primary corridors open. Shelters operating normally under Stark backup power.',
    fridayAlert: 'All orbital relays nominal. Greenwich Sanctum perimeter under passive watch.',
    intensity: 0,
  },
  {
    id: 1,
    code: 'PHASE 01',
    label: 'LATVERIA ANOMALY',
    threatLevel: 'HIGH',
    gridIntegrity: 84,
    riftEnergy: 38,
    sectorsBreached: 1,
    description: 'Thames grid interference begins. Westminster Bridge enters caution advisory.',
    fridayAlert: 'Arcane-tachyon surge detected. Rerouting traffic away from Westminster Bridge.',
    intensity: 0.25,
  },
  {
    id: 2,
    code: 'PHASE 02',
    label: 'GLOBAL INCURSION',
    threatLevel: 'SEVERE',
    gridIntegrity: 61,
    riftEnergy: 64,
    sectorsBreached: 3,
    description: 'Docklands rift opens. Blackwall Tunnel closed; alternative routes activated.',
    fridayAlert: 'Blackwall Tunnel compromised! Evacuees redirected via Woolwich High Corridor.',
    intensity: 0.55,
  },
  {
    id: 3,
    code: 'PHASE 03',
    label: 'STARK GRID BREACH',
    threatLevel: 'CRITICAL',
    gridIntegrity: 32,
    riftEnergy: 87,
    sectorsBreached: 6,
    description: 'Victoria Embankment blocked. Waterloo Vault near capacity; emergency SOS surge.',
    fridayAlert: 'Firewall breach on relays 04–09! Multiple primary evac routes compromised.',
    intensity: 0.82,
  },
  {
    id: 4,
    code: 'PHASE 04',
    label: 'DOOM ASCENDANT',
    threatLevel: 'OMEGA-DOOM',
    gridIntegrity: 7,
    riftEnergy: 100,
    sectorsBreached: 8,
    description: 'Planetary command grid compromised. Maximum threat zone expansion active.',
    fridayAlert: 'OVERRIDE: "There is no Stark Defense Network. There is only DOOM."',
    intensity: 1,
  },
]

export const SYSTEM_ANNOUNCEMENTS = [
  'SIMULATED DATA NOTICE — DEMONSTRATION EMERGENCY INTELLIGENCE NETWORK',
  'STARK INDUSTRIES // A.E.G.I.S. LIVE 2D TRACKING ONLINE',
  'AVENGERS INITIATIVE: 5 HEROES ACTIVE IN LONDON SECTOR',
  'GREENWICH SANCTUM: A2 APPROACH CLOSED — USE DESIGNATED EVAC CORRIDORS',
  'SHELTERS: KING’S CROSS & STRATFORD ACCEPTING EVACUEES',
]
