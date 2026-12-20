import React, { useMemo, useState } from 'react'
import { RoadHazard, ThreatNode } from '../../data/intel'
import { ShelterFacilityKey, ShelterRecommendation, getShelterRecommendations } from '../../services/shelterIntelligence'
import { RoutePoint } from '../../services/routing'
import { ShelterSite, ShelterStatus } from '../../data/shelters'

interface ShelterIntelligenceModuleProps {
  shelters: ShelterSite[]
  origin: RoutePoint | null
  userLocationAvailable: boolean
  threats: ThreatNode[]
  roads: RoadHazard[]
  phaseIndex: number
  doomIntensity: number
  simulationError: string | null
  onFindNearby: () => void
  onLocateShelter: (shelter: ShelterSite) => void
  onSetDestination: (shelter: ShelterSite) => void
  onAssignEvacuees: (shelterId: string, count: number) => void
  onResetSimulation: () => void
}

type AvailabilityFilter = 'AVAILABLE' | 'ALL' | ShelterStatus
type RecommendationSort = 'suitability' | 'distance'
type RegionFilter = 'ALL' | ShelterSite['region']

const FACILITY_OPTIONS: { key: ShelterFacilityKey; label: string }[] = [
  { key: 'medicalSupport', label: 'MEDICAL' },
  { key: 'food', label: 'FOOD' },
  { key: 'water', label: 'WATER' },
  { key: 'electricity', label: 'POWER' },
  { key: 'accessibilitySupport', label: 'ACCESS' },
  { key: 'emergencyAssistance', label: 'EMERGENCY' },
]

const STATUS_COLOR: Record<ShelterStatus, string> = {
  OPEN: 'text-[#4caf6a]',
  'NEAR FULL': 'text-[#f08a1c]',
  FULL: 'text-[#d33a3a]',
  CLOSED: 'text-[#d33a3a]',
}

function matchesSearch(shelter: ShelterSite, query: string): boolean {
  const search = query.trim().toLocaleLowerCase()
  return (
    search.length === 0 ||
    shelter.name.toLocaleLowerCase().includes(search) ||
    shelter.locality.toLocaleLowerCase().includes(search) ||
    shelter.region.toLocaleLowerCase().includes(search)
  )
}

function statusMatches(shelter: ShelterSite, filter: AvailabilityFilter): boolean {
  if (filter === 'ALL') return true
  if (filter === 'AVAILABLE') return shelter.status === 'OPEN' || shelter.status === 'NEAR FULL'
  return shelter.status === filter
}

function facilitySummary(shelter: ShelterSite): string {
  return FACILITY_OPTIONS
    .filter(({ key }) => shelter.facilities[key])
    .map(({ label }) => label)
    .join(' · ')
}

export const ShelterIntelligenceModule: React.FC<ShelterIntelligenceModuleProps> = ({
  shelters,
  origin,
  userLocationAvailable,
  threats,
  roads,
  phaseIndex,
  doomIntensity,
  simulationError,
  onFindNearby,
  onLocateShelter,
  onSetDestination,
  onAssignEvacuees,
  onResetSimulation,
}) => {
  const [query, setQuery] = useState('')
  const [availability, setAvailability] = useState<AvailabilityFilter>('AVAILABLE')
  const [region, setRegion] = useState<RegionFilter>('ALL')
  const [requiredFacilities, setRequiredFacilities] = useState<ShelterFacilityKey[]>([])
  const [minimumCapacity, setMinimumCapacity] = useState(1)
  const [sortBy, setSortBy] = useState<RecommendationSort>('suitability')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [assignmentCount, setAssignmentCount] = useState(25)

  const originCoordinates = useMemo<[number, number] | null>(
    () => (origin ? [origin.lat, origin.lng] : null),
    [origin],
  )
  const recommendations = useMemo(() => {
    if (!originCoordinates) return []
    return getShelterRecommendations(shelters, {
      origin: originCoordinates,
      phaseIndex,
      doomIntensity,
      threats,
      roads,
      requiredFacilities,
      minimumCapacity,
    })
  }, [
    shelters,
    originCoordinates,
    phaseIndex,
    doomIntensity,
    threats,
    roads,
    requiredFacilities,
    minimumCapacity,
  ])

  const sortedRecommendations = useMemo(() => {
    const filtered = recommendations.filter(
      ({ shelter }) =>
        matchesSearch(shelter, query) &&
        (region === 'ALL' || shelter.region === region) &&
        statusMatches(shelter, availability),
    )
    return sortBy === 'distance'
      ? [...filtered].sort((a, b) => a.distanceKm - b.distanceKm)
      : filtered
  }, [recommendations, query, region, availability, sortBy])

  const filteredShelters = useMemo(
    () =>
      shelters.filter(
        (shelter) =>
          matchesSearch(shelter, query) &&
          (region === 'ALL' || shelter.region === region) &&
          requiredFacilities.every((facility) => shelter.facilities[facility]) &&
          statusMatches(shelter, availability),
      ),
    [shelters, query, region, availability, requiredFacilities],
  )

  const selectedShelter = shelters.find((shelter) => shelter.id === selectedId) ?? null
  const regionShelters = shelters.filter((shelter) => region === 'ALL' || shelter.region === region)
  const availableShelters = regionShelters.filter(
    (shelter) => shelter.status === 'OPEN' || shelter.status === 'NEAR FULL',
  )
  const totalCapacity = regionShelters.reduce((sum, shelter) => sum + shelter.totalCapacity, 0)
  const availableCapacity = regionShelters.reduce(
    (sum, shelter) => sum + shelter.availableCapacity,
    0,
  )

  const toggleFacility = (facility: ShelterFacilityKey) => {
    setRequiredFacilities((current) =>
      current.includes(facility)
        ? current.filter((value) => value !== facility)
        : [...current, facility],
    )
  }

  const recommendationFor = (shelter: ShelterSite): ShelterRecommendation | undefined =>
    sortedRecommendations.find((recommendation) => recommendation.shelter.id === shelter.id)

  return (
    <div className="space-y-3 leading-snug">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#3f8fc4]/45 pb-1.5">
        <p className="text-[#ffe3b0]">&gt; SHELTER_NETWORK<span className="term-cursor">_</span></p>
        <span className="text-[#f08a1c]">ALL FACILITIES / CAPACITY / RISK: SIMULATED</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-3 gap-y-1 border-b border-[#17234a] pb-2 text-base">
        <p>REGION: <span className="text-[#ffe3b0]">{region}</span></p>
        <p>AVAILABLE: <span className="text-[#4caf6a]">{availableShelters.length}</span></p>
        <p>TOTAL CAPACITY: <span className="text-white">{totalCapacity.toLocaleString()}</span></p>
        <p>SPACES: <span className="text-[#7fc4ee]">{availableCapacity.toLocaleString()}</span></p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="SEARCH NAME / LOCALITY..."
          aria-label="Search shelters by name or locality"
          className="min-w-[180px] flex-1 bg-[#070c22] border-2 border-[#3f8fc4] px-2 py-1 text-white placeholder:text-slate-400"
        />
        <select
          value={region}
          onChange={(event) => setRegion(event.target.value as RegionFilter)}
          aria-label="Filter shelter region"
          className="bg-[#070c22] border-2 border-[#3f8fc4] px-2 py-1 text-white"
        >
          <option value="ALL">ALL REGIONS</option>
          <option value="PANVEL">PANVEL</option>
          <option value="NAVI MUMBAI">NAVI MUMBAI</option>
          <option value="LONDON">LONDON DEMO</option>
          <option value="GLOBAL">OTHER GLOBAL DEMOS</option>
        </select>
        <select
          value={availability}
          onChange={(event) => setAvailability(event.target.value as AvailabilityFilter)}
          aria-label="Filter shelter availability"
          className="bg-[#070c22] border-2 border-[#3f8fc4] px-2 py-1 text-white"
        >
          <option value="AVAILABLE">AVAILABLE DESTINATIONS</option>
          <option value="ALL">ALL STATUSES</option>
          <option value="OPEN">OPEN</option>
          <option value="NEAR FULL">NEAR FULL</option>
          <option value="FULL">FULL</option>
          <option value="CLOSED">CLOSED</option>
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-[#17234a] pb-2">
        <span className="text-[#7fc4ee]">REQUIRED FACILITIES:</span>
        {FACILITY_OPTIONS.map(({ key, label }) => (
          <label key={key} className="inline-flex items-center gap-1 cursor-pointer text-base">
            <input
              type="checkbox"
              checked={requiredFacilities.includes(key)}
              onChange={() => toggleFacility(key)}
              className="accent-[#4caf6a]"
            />
            {label}
          </label>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[#7fc4ee]">
          ORIGIN: {origin?.name ?? 'SET AN ORIGIN'} {userLocationAvailable ? '· GPS FIX' : '· DEMO'}
        </span>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onFindNearby}
            className="text-[#ffe3b0] underline hover:text-white cursor-pointer"
          >
            [{userLocationAvailable ? 'REFRESH_NEAR_ME' : 'FIND_NEAR_ME'}]
          </button>
          <button
            type="button"
            onClick={onResetSimulation}
            className="text-[#d33a3a] underline hover:text-white cursor-pointer"
          >
            [RESET_DEMO]
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b border-[#3f8fc4]/35 pb-1.5">
        <span className="text-[#ffe3b0]">&gt; RECOMMENDED DESTINATIONS · SIMULATED SUITABILITY / DIRECT DISTANCE</span>
        <label className="inline-flex items-center gap-1 text-base">
          MIN SPACES
          <input
            type="number"
            min={1}
            value={minimumCapacity}
            onChange={(event) => setMinimumCapacity(Math.max(1, event.currentTarget.valueAsNumber || 1))}
            className="w-20 bg-[#070c22] border border-[#3f8fc4] px-1 py-0.5"
          />
        </label>
        <label className="inline-flex items-center gap-1 text-base">
          SORT
          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value as RecommendationSort)}
            className="bg-[#070c22] border border-[#3f8fc4] px-1 py-0.5"
          >
            <option value="suitability">SUITABILITY</option>
            <option value="distance">DISTANCE</option>
          </select>
        </label>
      </div>

      {sortedRecommendations.length === 0 ? (
        <p className="text-[#f08a1c]">NO AVAILABLE MATCHES. ADJUST SEARCH OR FACILITY REQUIREMENTS.</p>
      ) : (
        <div className="space-y-2">
          {sortedRecommendations.slice(0, 6).map((recommendation, index) => (
            <RecommendationRow
              key={recommendation.shelter.id}
              recommendation={recommendation}
              index={index}
              selected={selectedId === recommendation.shelter.id}
              onSelect={() => setSelectedId(recommendation.shelter.id)}
            />
          ))}
        </div>
      )}

      <div className="border-t border-[#17234a] pt-2">
        <p className="text-[#7fc4ee] mb-1">SHELTER RECORDS ({filteredShelters.length})</p>
        <div className="space-y-1">
          {filteredShelters.map((shelter, index) => {
            const recommendation = recommendationFor(shelter)
            return (
              <button
                type="button"
                key={shelter.id}
                onClick={() => setSelectedId(shelter.id)}
                className={`w-full flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-left border-b border-[#17234a]/80 py-1 cursor-pointer ${
                  selectedId === shelter.id ? 'text-[#ffe3b0]' : 'text-white hover:text-[#7fc4ee]'
                }`}
              >
                <span>{String(index + 1).padStart(2, '0')} {shelter.name}</span>
                <span className={STATUS_COLOR[shelter.status]}>
                  {shelter.status} · {shelter.availableCapacity}/{shelter.totalCapacity}
                  {recommendation ? ` · ${recommendation.distanceKm} KM` : ''}
                </span>
                <span className="w-full pl-6 text-sm text-[#7fc4ee]">
                  {shelter.locality} · {facilitySummary(shelter)}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {selectedShelter && (
        <section className="border-t-2 border-[#3f8fc4] pt-2 space-y-1.5" aria-label="Selected shelter details">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[#ffe3b0]">{selectedShelter.name}</p>
            <span className={STATUS_COLOR[selectedShelter.status]}>
              SIMULATED STATUS: {selectedShelter.status}
            </span>
          </div>
          <p>LOCALITY: {selectedShelter.locality} · {selectedShelter.region}</p>
          <p>
            OCCUPANCY: {selectedShelter.occupancy} / {selectedShelter.totalCapacity}
            {' · '}AVAILABLE: {selectedShelter.availableCapacity}
          </p>
          <div className="h-2 w-full bg-[#070c22] border border-[#17234a]" aria-label="Shelter capacity">
            <div
              className="h-full bg-[#3f8fc4]"
              style={{
                width: `${Math.min(100, (selectedShelter.occupancy / selectedShelter.totalCapacity) * 100)}%`,
              }}
            />
          </div>
          <p>FACILITIES (SIMULATED): {facilitySummary(selectedShelter) || 'NONE LISTED'}</p>
          <p>SHELTER THREAT EXPOSURE (SIMULATED): {selectedShelter.threatExposure}/100</p>
          {recommendationFor(selectedShelter) && (
            <p>
              DIRECT-PATH THREAT ESTIMATE (SIMULATED): {recommendationFor(selectedShelter)?.threatExposure}/100
            </p>
          )}
          <p className="text-slate-400">LAST UPDATED (SIMULATED): {selectedShelter.lastUpdated}</p>

          {recommendationFor(selectedShelter) && (
            <p className="text-[#4caf6a]">
              WHY: {recommendationFor(selectedShelter)?.reasons.join(' · ') || 'AVAILABLE DESTINATION'}
              {' · '}SUITABILITY {recommendationFor(selectedShelter)?.suitabilityScore}/100 SIMULATED
            </p>
          )}
          {recommendationFor(selectedShelter)?.blockedRoads.map((road) => (
            <p key={road} className="text-[#d33a3a]">! ROUTE AFFECTED BY SIMULATED CLOSURE: {road}</p>
          ))}
          {recommendationFor(selectedShelter)?.cautionRoads.map((road) => (
            <p key={road} className="text-[#f08a1c]">! SIMULATED ROUTE CAUTION: {road}</p>
          ))}

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => onLocateShelter(selectedShelter)}
              className="text-[#7fc4ee] underline hover:text-white cursor-pointer"
            >
              [LOCATE_ON_MAP]
            </button>
            <button
              type="button"
              disabled={selectedShelter.status === 'FULL' || selectedShelter.status === 'CLOSED'}
              onClick={() => onSetDestination(selectedShelter)}
              className="text-[#4caf6a] underline hover:text-white cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              [SET_DESTINATION_AND_ROUTE]
            </button>
            <label className="inline-flex items-center gap-1">
              ASSIGN EVACUEES
              <input
                type="number"
                min={1}
                max={selectedShelter.availableCapacity}
                value={assignmentCount}
                onChange={(event) => setAssignmentCount(event.currentTarget.valueAsNumber || 1)}
                className="w-16 bg-[#070c22] border border-[#3f8fc4] px-1 py-0.5"
              />
            </label>
            <button
              type="button"
              disabled={
                selectedShelter.status === 'CLOSED' ||
                assignmentCount < 1 ||
                assignmentCount > selectedShelter.availableCapacity
              }
              onClick={() => onAssignEvacuees(selectedShelter.id, assignmentCount)}
              className="text-[#ffe3b0] underline hover:text-white cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              [SIMULATE_ARRIVAL]
            </button>
          </div>
        </section>
      )}

      {simulationError && <p role="alert" className="text-[#d33a3a]">{simulationError}</p>}

      <p className="border-t border-[#17234a] pt-1 text-sm text-slate-400">
        Recommendations are simulated planning estimates, not verified safety assessments. Road routes are calculated with the existing routing service.
        Direct distances and pre-route exposure use a straight-line advisory; selected destinations use the road-routing result.
      </p>
    </div>
  )
}

const RecommendationRow: React.FC<{
  recommendation: ShelterRecommendation
  index: number
  selected: boolean
  onSelect: () => void
}> = ({ recommendation, index, selected, onSelect }) => (
  <button
    type="button"
    onClick={onSelect}
    className={`w-full text-left border-b border-[#17234a] pb-1.5 cursor-pointer ${
      selected ? 'text-[#ffe3b0]' : 'text-white hover:text-[#ffe3b0]'
    }`}
  >
    <div className="flex flex-wrap items-center justify-between gap-x-2">
      <span>{String(index + 1).padStart(2, '0')} {recommendation.shelter.name}</span>
      <span className="text-[#7fc4ee]">
        DIRECT {recommendation.distanceKm} KM · {recommendation.shelter.availableCapacity} SPACES · SCORE {recommendation.suitabilityScore}
      </span>
    </div>
    <div className="pl-6 text-sm text-[#4caf6a]">
      {recommendation.reasons.join(' · ') || 'CAPACITY AVAILABLE'}
      {' · '}THREAT {recommendation.threatExposure}/100 SIMULATED
    </div>
  </button>
)
