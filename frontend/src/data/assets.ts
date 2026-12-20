export interface AssetSpec {
  id: string
  label: string
  src: string
  filename: string
  dimensions: string
  aspectRatio: string
  placement: string
  available: boolean
  notes: string
}

/**
 * Central registry for local illustration and character-asset slots.
 * Character and franchise-brand assets stay disabled unless an authorized local
 * image is supplied; the interface uses a labeled placeholder in the meantime.
 */
export const CHARACTER_ASSETS: Record<string, AssetSpec> = {
  doom: {
    id: 'doom',
    label: 'Doctor Doom (Victor Von Doom)',
    src: '/assets/characters/doctor-doom.jpg',
    filename: 'public/assets/characters/doctor-doom.jpg',
    dimensions: '800 × 1000 px',
    aspectRatio: '4:5 portrait',
    placement: 'Primary Threat Dossier & DOOM Simulation Header',
    available: false,
    notes: 'No authorized local image is available. Do not redistribute unlicensed character artwork.',
  },
  ironMan: {
    id: 'ironMan',
    label: 'Iron Man / Tony Stark',
    src: '/assets/characters/iron-man.jpg',
    filename: 'public/assets/characters/iron-man.jpg',
    dimensions: '800 × 1000 px',
    aspectRatio: '4:5 portrait',
    placement: 'Stark Command Dossier & Avengers Roster',
    available: false,
    notes: 'No authorized local image is available. Do not redistribute unlicensed character artwork.',
  },
  captainAmerica: {
    id: 'captainAmerica',
    label: 'Captain America',
    src: '/assets/characters/captain-america.jpg',
    filename: 'public/assets/characters/captain-america.jpg',
    dimensions: '800 × 1000 px',
    aspectRatio: '4:5 portrait',
    placement: 'Avengers Initiative Roster & Map Sightings',
    available: false,
    notes: 'No authorized local image is available. Use a square object-fit crop for roster thumbnails.',
  },
  thor: {
    id: 'thor',
    label: 'Thor Odinson',
    src: '/assets/characters/thor.jpg',
    filename: 'public/assets/characters/thor.jpg',
    dimensions: '800 × 1000 px',
    aspectRatio: '4:5 portrait',
    placement: 'Avengers Initiative Roster & Map Sightings',
    available: false,
    notes: 'No authorized local image is available. Use a square object-fit crop for roster thumbnails.',
  },
  hulk: {
    id: 'hulk',
    label: 'Hulk (Bruce Banner)',
    src: '/assets/characters/hulk.jpg',
    filename: 'public/assets/characters/hulk.jpg',
    dimensions: '800 × 1000 px',
    aspectRatio: '4:5 portrait',
    placement: 'Avengers Initiative Roster & Map Sightings',
    available: false,
    notes: 'No authorized local image is available. Use a square object-fit crop for roster thumbnails.',
  },
  blackWidow: {
    id: 'blackWidow',
    label: 'Black Widow (Natasha Romanoff)',
    src: '/assets/characters/black-widow.jpg',
    filename: 'public/assets/characters/black-widow.jpg',
    dimensions: '800 × 1000 px',
    aspectRatio: '4:5 portrait',
    placement: 'Avengers Initiative Roster & Map Sightings',
    available: false,
    notes: 'No authorized local image is available. Use a square object-fit crop for roster thumbnails.',
  },
  spiderMan: {
    id: 'spiderMan',
    label: 'Spider-Man (Peter Parker)',
    src: '/assets/characters/spider-man.jpg',
    filename: 'public/assets/characters/spider-man.jpg',
    dimensions: '800 × 1000 px',
    aspectRatio: '4:5 portrait',
    placement: 'Avengers Initiative Roster & Map Sightings',
    available: false,
    notes: 'No authorized local image is available. Use a square object-fit crop for roster thumbnails.',
  },
  doctorStrange: {
    id: 'doctorStrange',
    label: 'Doctor Strange (Stephen Strange)',
    src: '/assets/characters/doctor-strange.jpg',
    filename: 'public/assets/characters/doctor-strange.jpg',
    dimensions: '800 × 1000 px',
    aspectRatio: '4:5 portrait',
    placement: 'Avengers Initiative Roster & Sanctum Sightings',
    available: false,
    notes: 'No authorized local image is available. Use a square object-fit crop for roster thumbnails.',
  },
}

export const BRAND_ASSETS: Record<string, AssetSpec> = {
  aegisWordmark: {
    id: 'aegisWordmark',
    label: 'A.E.G.I.S. Network Wordmark',
    src: '/assets/logos/aegis-wordmark.svg',
    filename: 'public/assets/logos/aegis-wordmark.svg',
    dimensions: '760 × 150 SVG viewBox',
    aspectRatio: '5.07:1',
    placement: 'Boot Sequence',
    available: true,
    notes: 'Original A.E.G.I.S. project identity artwork; not an official Marvel or Stark Industries logo.',
  },
  responseNetworkEmblem: {
    id: 'responseNetworkEmblem',
    label: 'A.E.G.I.S. Response Network Emblem',
    src: '/assets/logos/response-network-emblem.svg',
    filename: 'public/assets/logos/response-network-emblem.svg',
    dimensions: '128 × 128 SVG viewBox',
    aspectRatio: '1:1',
    placement: 'Network Module',
    available: true,
    notes: 'Original generic response-network emblem; not an Avengers insignia.',
  },
  latveriaRecon: {
    id: 'latveriaRecon',
    label: 'Doomstadt Citadel Satellite Recon',
    src: '/assets/latveria-recon.jpg',
    filename: 'public/assets/latveria-recon.jpg',
    dimensions: '1600 × 900 px',
    aspectRatio: '16:9 landscape',
    placement: 'Latveria Citadel Reconnaissance Dossier',
    available: true,
    notes: 'Generated high-altitude nocturnal satellite recon asset.',
  },
  starkLogo: {
    id: 'starkLogo',
    label: 'Stark Industries Logo',
    src: '/assets/stark-industries-logo.png',
    filename: 'public/assets/stark-industries-logo.png',
    dimensions: '600 × 180 px (transparent PNG/SVG)',
    aspectRatio: '3:1 horizontal',
    placement: 'Boot Screen & Command Header',
    available: false,
    notes: 'No official/licensed logo file is included; do not enable without distribution rights.',
  },
  avengersLogo: {
    id: 'avengersLogo',
    label: 'Avengers Initiative Emblem',
    src: '/assets/avengers-logo.png',
    filename: 'public/assets/avengers-logo.png',
    dimensions: '512 × 512 px (transparent PNG/SVG)',
    aspectRatio: '1:1 square',
    placement: 'Boot Screen, Header & Emergency Alliance Banner',
    available: false,
    notes: 'No official/licensed logo file is included; do not enable without distribution rights.',
  },
  arcReactor: {
    id: 'arcReactor',
    label: 'Arc Reactor Photo',
    src: '/assets/arc-reactor.jpg',
    filename: 'public/assets/arc-reactor.jpg',
    dimensions: '800 × 800 px',
    aspectRatio: '1:1 square',
    placement: 'Stark Facility / Tech Reference Panel',
    available: false,
    notes: 'No authorized film-prop image is included. The application uses its existing original inline core illustration.',
  },
}
