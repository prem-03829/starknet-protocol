import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  EVAC_ORIGINS,
  SAFE_ZONES,
  RoadHazard,
  ShelterSite,
  ThreatNode,
} from '../../data/intel'
import { CatalogLocation, LocationCategory } from '../../data/panvel'
import {
  deduplicateLocations,
  searchLocalCatalog,
  searchNominatimLocations,
} from '../../services/geocoding'
import { EvaluatedRoute, haversineMeters, RoutePoint } from '../../services/routing'
import { ShelterIntelligenceModule } from './ShelterIntelligenceModule'
import {
  RescueCoordinationModule,
  RescueCoordinationModuleProps,
} from './RescueCoordinationModule'

interface EmergencyModuleProps {
  shelters: ShelterSite[]
  rescueCoordination: RescueCoordinationModuleProps
  originOptions: RoutePoint[]
  destinationOptions: RoutePoint[]
  panvelLocations: CatalogLocation[]
  selectedOriginId: string
  selectedDestId: string
  onChangeOrigin: (id: string) => void
  onChangeDest: (id: string) => void
  onPickOriginOnMap: () => void
  onPickDestOnMap: () => void
  onSelectCatalogOrigin: (loc: CatalogLocation) => void
  onSelectCatalogDest: (loc: CatalogLocation) => void
  onFocusPanvelRegion: () => void
  onCalculateRoute: () => void
  onClearRoute: () => void
  onViewRouteOnMap: () => void
  onSelectRoute: (id: string) => void
  calculatedRoutes: EvaluatedRoute[]
  selectedRouteId: string | null
  routeLoading: boolean
  routeError: string | null
  recalcNotice: string | null
  activeOrigin: RoutePoint | null
  activeDestination: RoutePoint | null
  shelterOrigin: RoutePoint | null
  phaseIndex: number
  doomIntensity: number
  threats: ThreatNode[]
  roads: RoadHazard[]
  userLocationAvailable: boolean
  shelterError: string | null
  onFindNearbyShelters: () => void
  onSetShelterDestination: (shelter: ShelterSite) => void
  onAssignShelterEvacuees: (shelterId: string, count: number) => void
  onResetShelterSimulation: () => void
  onFocusShelter: (shelter: ShelterSite) => void
}

export const EmergencyModule: React.FC<EmergencyModuleProps> = ({
  shelters,
  rescueCoordination,
  originOptions,
  destinationOptions,
  panvelLocations,
  selectedOriginId,
  selectedDestId,
  onChangeOrigin,
  onChangeDest,
  onPickOriginOnMap,
  onPickDestOnMap,
  onSelectCatalogOrigin,
  onSelectCatalogDest,
  onFocusPanvelRegion,
  onCalculateRoute,
  onClearRoute,
  onViewRouteOnMap,
  onSelectRoute,
  calculatedRoutes,
  selectedRouteId,
  routeLoading,
  routeError,
  recalcNotice,
  activeOrigin,
  activeDestination,
  shelterOrigin,
  phaseIndex,
  doomIntensity,
  threats,
  roads,
  userLocationAvailable,
  shelterError,
  onFindNearbyShelters,
  onSetShelterDestination,
  onAssignShelterEvacuees,
  onResetShelterSimulation,
  onFocusShelter,
}) => {
  const [subTab, setSubTab] = useState<'evac' | 'shelters' | 'sos'>('evac')
  const [showSteps, setShowSteps] = useState(false)
  const [categoryFilter, setCategoryFilter] = useState<LocationCategory | 'ALL'>('ALL')
  const [originQuery, setOriginQuery] = useState('')
  const [destQuery, setDestQuery] = useState('')
  const [originOsmResults, setOriginOsmResults] = useState<CatalogLocation[]>([])
  const [destOsmResults, setDestOsmResults] = useState<CatalogLocation[]>([])
  const [osmSearching, setOsmSearching] = useState<'origin' | 'dest' | null>(null)
  const originAbortRef = useRef<AbortController | null>(null)
  const destAbortRef = useRef<AbortController | null>(null)

  const activeRoute =
    calculatedRoutes.find((r) => r.id === selectedRouteId) ?? calculatedRoutes[0] ?? null

  const currentOriginPoint = useMemo(
    () => originOptions.find((o) => o.id === selectedOriginId) ?? activeOrigin ?? originOptions[0] ?? null,
    [originOptions, selectedOriginId, activeOrigin],
  )

  const originSuggestions = useMemo(() => {
    if (!originQuery.trim()) return []
    const local = searchLocalCatalog(originQuery, panvelLocations, categoryFilter)
    return deduplicateLocations([...local, ...originOsmResults]).slice(0, 6)
  }, [originQuery, panvelLocations, categoryFilter, originOsmResults])

  const destSuggestions = useMemo(() => {
    if (!destQuery.trim()) return []
    const local = searchLocalCatalog(destQuery, panvelLocations, categoryFilter)
    return deduplicateLocations([...local, ...destOsmResults]).slice(0, 6)
  }, [destQuery, panvelLocations, categoryFilter, destOsmResults])

  const nearbyLocations = useMemo(() => {
    if (!currentOriginPoint) return []
    return panvelLocations
      .filter((loc) => loc.id !== currentOriginPoint.id)
      .filter((loc) => categoryFilter === 'ALL' || loc.category === categoryFilter)
      .map((loc) => ({
        loc,
        distanceMeters: haversineMeters(
          [currentOriginPoint.lat, currentOriginPoint.lng],
          [loc.lat, loc.lng],
        ),
      }))
      .sort((a, b) => a.distanceMeters - b.distanceMeters)
      .slice(0, 5)
  }, [currentOriginPoint, panvelLocations, categoryFilter])

  // Debounced Nominatim fallback only when local matches are sparse (>= 700ms pause)
  useEffect(() => {
    const q = originQuery.trim()
    if (q.length < 3) {
      setOriginOsmResults([])
      return
    }
    const localCount = searchLocalCatalog(q, panvelLocations, categoryFilter).length
    if (localCount >= 3) return
    const timer = window.setTimeout(async () => {
      originAbortRef.current?.abort()
      const ctrl = new AbortController()
      originAbortRef.current = ctrl
      setOsmSearching('origin')
      try {
        const res = await searchNominatimLocations(q, ctrl.signal)
        if (!ctrl.signal.aborted) setOriginOsmResults(res)
      } catch {
        // Ignore abort / network errors for optional autocomplete
      } finally {
        if (!ctrl.signal.aborted) setOsmSearching(null)
      }
    }, 700)
    return () => {
      window.clearTimeout(timer)
      originAbortRef.current?.abort()
    }
  }, [originQuery, panvelLocations, categoryFilter])

  useEffect(() => {
    const q = destQuery.trim()
    if (q.length < 3) {
      setDestOsmResults([])
      return
    }
    const localCount = searchLocalCatalog(q, panvelLocations, categoryFilter).length
    if (localCount >= 3) return
    const timer = window.setTimeout(async () => {
      destAbortRef.current?.abort()
      const ctrl = new AbortController()
      destAbortRef.current = ctrl
      setOsmSearching('dest')
      try {
        const res = await searchNominatimLocations(q, ctrl.signal)
        if (!ctrl.signal.aborted) setDestOsmResults(res)
      } catch {
        // Ignore abort / network errors for optional autocomplete
      } finally {
        if (!ctrl.signal.aborted) setOsmSearching(null)
      }
    }, 700)
    return () => {
      window.clearTimeout(timer)
      destAbortRef.current?.abort()
    }
  }, [destQuery, panvelLocations, categoryFilter])

  return (
    <div className="space-y-3 leading-snug">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-[#17234a]">
        <div className="flex gap-3">
          {(
            [
              { id: 'evac', label: 'ROUTES' },
              { id: 'shelters', label: 'SHELTERS' },
              { id: 'sos', label: 'SOS_LOG' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`cursor-pointer ${
                subTab === tab.id ? 'text-[#ffe3b0] underline' : 'text-[#7fc4ee] hover:text-white'
              }`}
            >
              [{tab.label}]
            </button>
          ))}
        </div>
        <span className="text-[#f08a1c]">OSRM + SIMULATED THREATS</span>
      </div>

      {subTab === 'evac' && (
        <div className="space-y-3">
          {/* Panvel Demo Region & Category Filter Bar */}
          <div className="flex flex-wrap items-center gap-2 pb-1.5 border-b border-[#3f8fc4]/35 text-base">
            <button
              type="button"
              onClick={onFocusPanvelRegion}
              className="text-[#ffe3b0] hover:text-white underline cursor-pointer"
            >
              [PANVEL_REGION]
            </button>
            <span className="text-[#3f8fc4]">|</span>
            {(
              [
                'ALL',
                'EDUCATION',
                'TRANSPORT',
                'HOSPITALS',
                'SAFE ZONES',
                'SHELTERS',
                'LANDMARKS',
              ] as const
            ).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`cursor-pointer ${
                  categoryFilter === cat ? 'text-[#4caf6a] underline' : 'text-[#7fc4ee] hover:text-white'
                }`}
              >
                [{cat}]
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[#7fc4ee]">ORIGIN:</span>
                <button
                  type="button"
                  onClick={onPickOriginOnMap}
                  className="text-[#f08a1c] hover:text-white underline cursor-pointer text-base"
                >
                  [PICK_ON_MAP]
                </button>
              </div>
              <input
                type="text"
                value={originQuery}
                onChange={(e) => setOriginQuery(e.target.value)}
                placeholder="SEARCH ORIGIN (E.G. PILLAI, PANVEL)..."
                className="mt-1 w-full bg-[#070c22] border border-[#3f8fc4] px-2 py-1 text-white placeholder-[#5f9ec7] text-base"
              />
              {originSuggestions.length > 0 && (
                <div className="mt-1 max-h-32 overflow-y-auto bg-[#070c22] border border-[#3f8fc4] divide-y divide-[#17234a]">
                  {originSuggestions.map((loc) => (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => {
                        onSelectCatalogOrigin(loc)
                        setOriginQuery('')
                      }}
                      className="w-full text-left px-2 py-1 hover:bg-[#17234a] text-white cursor-pointer flex items-center justify-between gap-2 text-base"
                    >
                      <span className="truncate">{loc.name}</span>
                      <span className={loc.isSimulated ? 'text-[#f08a1c] shrink-0' : 'text-[#4caf6a] shrink-0'}>
                        [{loc.isSimulated ? 'SIMULATED' : loc.category}]
                      </span>
                    </button>
                  ))}
                </div>
              )}
              {osmSearching === 'origin' && (
                <div className="text-[#7fc4ee] text-sm mt-0.5">SEARCHING OSM...</div>
              )}
              <select
                value={selectedOriginId}
                onChange={(e) => onChangeOrigin(e.target.value)}
                className="mt-1 w-full bg-[#070c22] border border-[#3f8fc4] px-2 py-1 text-white"
              >
                {originOptions.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
                {originOptions.length === 0 &&
                  EVAC_ORIGINS.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <span className="text-[#7fc4ee]">DESTINATION:</span>
                <button
                  type="button"
                  onClick={onPickDestOnMap}
                  className="text-[#f08a1c] hover:text-white underline cursor-pointer text-base"
                >
                  [PICK_ON_MAP]
                </button>
              </div>
              <input
                type="text"
                value={destQuery}
                onChange={(e) => setDestQuery(e.target.value)}
                placeholder="SEARCH DEST (E.G. STATION, HOSPITAL)..."
                className="mt-1 w-full bg-[#070c22] border border-[#3f8fc4] px-2 py-1 text-white placeholder-[#5f9ec7] text-base"
              />
              {destSuggestions.length > 0 && (
                <div className="mt-1 max-h-32 overflow-y-auto bg-[#070c22] border border-[#3f8fc4] divide-y divide-[#17234a]">
                  {destSuggestions.map((loc) => (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => {
                        onSelectCatalogDest(loc)
                        setDestQuery('')
                      }}
                      className="w-full text-left px-2 py-1 hover:bg-[#17234a] text-white cursor-pointer flex items-center justify-between gap-2 text-base"
                    >
                      <span className="truncate">{loc.name}</span>
                      <span className={loc.isSimulated ? 'text-[#f08a1c] shrink-0' : 'text-[#4caf6a] shrink-0'}>
                        [{loc.isSimulated ? 'SIMULATED' : loc.category}]
                      </span>
                    </button>
                  ))}
                </div>
              )}
              {osmSearching === 'dest' && (
                <div className="text-[#7fc4ee] text-sm mt-0.5">SEARCHING OSM...</div>
              )}
              <select
                value={selectedDestId}
                onChange={(e) => onChangeDest(e.target.value)}
                className="mt-1 w-full bg-[#070c22] border border-[#3f8fc4] px-2 py-1 text-white"
              >
                <optgroup label="PANVEL / REAL & SIMULATED">
                  {destinationOptions
                    .filter((d) => d.id.startsWith('panvel-') || d.id.startsWith('custom-') || d.id.startsWith('osm-'))
                    .map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                </optgroup>
                <optgroup label="EMERGENCY SHELTERS (SIMULATED)">
                  {shelters.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="VERIFIED SAFE ZONES (SIMULATED)">
                  {SAFE_ZONES.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.name}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>
          </div>

          {/* Nearby Destinations from selected origin */}
          {nearbyLocations.length > 0 && (
            <div className="pt-1.5 border-t border-[#17234a] space-y-1">
              <div className="text-[#7fc4ee] text-base">
                NEARBY DESTINATIONS ({categoryFilter}):
              </div>
              <div className="space-y-1">
                {nearbyLocations.map(({ loc, distanceMeters }) => (
                  <div
                    key={loc.id}
                    className="flex flex-wrap items-center justify-between gap-2 text-base"
                  >
                    <span className="text-white truncate">
                      {loc.name}{' '}
                      <span className="text-[#7fc4ee]">
                        ({(distanceMeters / 1000).toFixed(2)} km · {loc.isSimulated ? 'SIMULATED' : loc.category})
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectCatalogDest(loc)}
                      className="text-[#4caf6a] hover:text-white underline cursor-pointer shrink-0"
                    >
                      [SET_DEST]
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Route Action Controls */}
          <div className="flex flex-wrap items-center gap-3 pb-2 border-b border-[#3f8fc4]/35">
            <button
              type="button"
              onClick={onCalculateRoute}
              disabled={routeLoading}
              className="text-[#4caf6a] hover:text-white underline cursor-pointer disabled:opacity-50"
            >
              [{routeLoading ? 'CALCULATING...' : 'CALCULATE_ROUTE'}]
            </button>
            {calculatedRoutes.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={onViewRouteOnMap}
                  className="text-[#ffe3b0] hover:text-white underline cursor-pointer"
                >
                  [VIEW_ON_MAP]
                </button>
                <button
                  type="button"
                  onClick={onClearRoute}
                  className="text-[#d33a3a] hover:text-white underline cursor-pointer"
                >
                  [CLEAR_ROUTE]
                </button>
              </>
            )}
          </div>

          {/* Recalculation Notice */}
          {recalcNotice && (
            <p className="text-[#f08a1c] border-l-2 border-[#f08a1c] pl-2">{recalcNotice}</p>
          )}

          {/* Error Display (no silent straight-line fallback) */}
          {routeError && (
            <div className="border-l-2 border-[#d33a3a] pl-2 space-y-0.5">
              <p className="text-[#d33a3a]">ROUTE CALCULATION FAILED:</p>
              <p className="text-white">{routeError}</p>
            </div>
          )}

          {/* Terminal Route Summary */}
          {activeRoute && activeOrigin && activeDestination && (
            <div className="space-y-2">
              <p className="text-[#ffe3b0]">&gt; ROUTE CALCULATED</p>
              <div className="space-y-0.5 pl-2 border-l-2 border-[#3f8fc4]">
                <p>ORIGIN: {activeOrigin.name.toUpperCase()}</p>
                <p>DESTINATION: {activeDestination.name.toUpperCase()}</p>
                <p>DISTANCE: {activeRoute.distanceKm} KM</p>
                <p>ESTIMATED TIME: {activeRoute.durationMin} MIN</p>
                <p>
                  ROUTE STATUS:{' '}
                  <span
                    className={
                      activeRoute.status === 'RECOMMENDED'
                        ? 'text-[#4caf6a]'
                        : activeRoute.status === 'CAUTION'
                          ? 'text-[#f08a1c]'
                          : 'text-[#d33a3a]'
                    }
                  >
                    {activeRoute.status}
                  </span>{' '}
                  (SAFETY: {activeRoute.safetyScore}/100)
                </p>
                <p>
                  THREAT EXPOSURE:{' '}
                  <span
                    className={
                      activeRoute.exposure === 'LOW'
                        ? 'text-[#4caf6a]'
                        : activeRoute.exposure === 'MODERATE'
                          ? 'text-[#f08a1c]'
                          : 'text-[#d33a3a]'
                    }
                  >
                    {activeRoute.exposure}
                  </span>
                </p>
              </div>

              {activeRoute.warnings.length > 0 && (
                <div className="space-y-0.5 text-[#f08a1c] pl-2">
                  {activeRoute.warnings.map((w, i) => (
                    <p key={i}>! {w}</p>
                  ))}
                </div>
              )}

              {/* Candidate / Alternative Routes */}
              {calculatedRoutes.length > 1 && (
                <div className="pt-2 border-t border-[#17234a] space-y-1.5">
                  <p className="text-[#7fc4ee]">ALTERNATIVE ROUTES ({calculatedRoutes.length}):</p>
                  {calculatedRoutes.map((r, i) => {
                    const isSelected = r.id === activeRoute.id
                    return (
                      <div key={r.id} className="flex items-center justify-between gap-2">
                        <span className={isSelected ? 'text-[#ffe3b0]' : 'text-slate-300'}>
                          0{i + 1} &nbsp;{r.distanceKm}KM / {r.durationMin}M —{' '}
                          <span className={r.isBlocked ? 'text-[#d33a3a]' : 'text-[#4caf6a]'}>
                            {r.status}
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => onSelectRoute(r.id)}
                          className={`underline cursor-pointer shrink-0 ${
                            isSelected ? 'text-[#ffe3b0]' : 'text-[#7fc4ee] hover:text-white'
                          }`}
                        >
                          [{isSelected ? 'ACTIVE' : 'SELECT'}]
                        </button>
                      </div>
                    )
                  })}
                </div>
              )}

              {/* Turn-by-Turn Instructions from OSRM */}
              {activeRoute.steps.length > 0 && (
                <div className="pt-2 border-t border-[#17234a] space-y-1">
                  <button
                    type="button"
                    onClick={() => setShowSteps((v) => !v)}
                    className="text-[#7fc4ee] hover:text-white underline cursor-pointer"
                  >
                    [{showSteps ? 'HIDE' : 'SHOW'}_DIRECTIONS ({activeRoute.steps.length})]
                  </button>
                  {showSteps && (
                    <div className="space-y-1 pl-2 pt-1 text-base text-slate-300">
                      {activeRoute.steps.map((st, idx) => (
                        <p key={idx}>
                          {String(idx + 1).padStart(2, '0')}. {st.instruction} ({st.distanceMeters}M)
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {subTab === 'shelters' && (
        <ShelterIntelligenceModule
          shelters={shelters}
          origin={shelterOrigin ?? currentOriginPoint}
          userLocationAvailable={userLocationAvailable}
          threats={threats}
          roads={roads}
          phaseIndex={phaseIndex}
          doomIntensity={doomIntensity}
          simulationError={shelterError}
          onFindNearby={onFindNearbyShelters}
          onLocateShelter={onFocusShelter}
          onSetDestination={onSetShelterDestination}
          onAssignEvacuees={onAssignShelterEvacuees}
          onResetSimulation={onResetShelterSimulation}
        />
      )}

      {subTab === 'sos' && (
        <RescueCoordinationModule {...rescueCoordination} />
      )}
    </div>
  )
}
