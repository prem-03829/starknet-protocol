import React, { useEffect, useMemo, useState } from 'react'
import {
  EvacuationOperation,
  PopulationLocalityStats,
} from '../../data/population'
import { RoadHazard, ThreatNode } from '../../data/intel'
import { ShelterSite } from '../../data/shelters'
import {
  getCommittedEvacuees,
  getEvacuationShelterRecommendations,
  isShelterInActiveThreatZone,
} from '../../services/populationIntelligence'

export interface PopulationIntelligenceModuleProps {
  localities: PopulationLocalityStats[]
  operations: EvacuationOperation[]
  shelters: ShelterSite[]
  threats: ThreatNode[]
  roads: RoadHazard[]
  phaseIndex: number
  doomIntensity: number
  selectedLocalityId: string
  error: string | null
  onSelectLocality: (localityId: string) => void
  onCreateOperation: (
    localityId: string,
    destinationShelterId: string,
    targetEvacuees: number,
  ) => string | null
  onStartOperation: (operationId: string) => void
  onPauseOperation: (operationId: string) => void
  onProcessArrivals: (operationId: string) => void
  onCompleteOperation: (operationId: string) => void
  onReassignDestination: (operationId: string, shelterId: string) => void
  onRunDemoScenario: () => string | null
  onResetDemo: () => void
  onLocateLocality: (locality: PopulationLocalityStats) => void
  onViewOperationRoute: (operation: EvacuationOperation) => void
}

const formatCount = (value: number) => value.toLocaleString()

const THREAT_COLOR: Record<PopulationLocalityStats['threatSeverity'], string> = {
  NOMINAL: 'text-[#4caf6a]',
  ELEVATED: 'text-[#7fc4ee]',
  HIGH: 'text-[#f08a1c]',
  CRITICAL: 'text-[#d33a3a]',
}

export const PopulationIntelligenceModule: React.FC<PopulationIntelligenceModuleProps> = ({
  localities,
  operations,
  shelters,
  threats,
  roads,
  phaseIndex,
  doomIntensity,
  selectedLocalityId,
  error,
  onSelectLocality,
  onCreateOperation,
  onStartOperation,
  onPauseOperation,
  onProcessArrivals,
  onCompleteOperation,
  onReassignDestination,
  onRunDemoScenario,
  onResetDemo,
  onLocateLocality,
  onViewOperationRoute,
}) => {
  const [targetValue, setTargetValue] = useState('160')
  const [destinationShelterId, setDestinationShelterId] = useState('')
  const [selectedOperationId, setSelectedOperationId] = useState('')
  const selectedLocality =
    localities.find((locality) => locality.id === selectedLocalityId) ?? localities[0]
  const parsedTarget = Number(targetValue)
  const targetIsValid = Number.isSafeInteger(parsedTarget) && parsedTarget > 0
  const recommendationTarget = targetIsValid ? parsedTarget : 1

  const recommendations = useMemo(
    () =>
      selectedLocality
        ? getEvacuationShelterRecommendations(
            selectedLocality,
            shelters,
            operations,
            threats,
            roads,
            phaseIndex,
            doomIntensity,
            recommendationTarget,
          )
        : [],
    [
      selectedLocality,
      shelters,
      operations,
      threats,
      roads,
      phaseIndex,
      doomIntensity,
      recommendationTarget,
    ],
  )
  const capacityAlternatives = useMemo(
    () =>
      recommendations.length === 0 && selectedLocality
        ? getEvacuationShelterRecommendations(
            selectedLocality,
            shelters,
            operations,
            threats,
            roads,
            phaseIndex,
            doomIntensity,
            1,
          )
        : [],
    [
      recommendations,
      selectedLocality,
      shelters,
      operations,
      threats,
      roads,
      phaseIndex,
      doomIntensity,
    ],
  )

  useEffect(() => {
    setDestinationShelterId('')
    setSelectedOperationId('')
  }, [selectedLocality?.id])

  useEffect(() => {
    if (!destinationShelterId && recommendations[0]) {
      setDestinationShelterId(recommendations[0].shelter.id)
    }
  }, [destinationShelterId, recommendations])

  const localityOperations = useMemo(
    () => operations.filter((operation) => operation.localityId === selectedLocality?.id),
    [operations, selectedLocality?.id],
  )
  const selectedOperation =
    localityOperations.find((operation) => operation.id === selectedOperationId) ??
    localityOperations[0] ??
    null
  const operationDestination = selectedOperation
    ? shelters.find((shelter) => shelter.id === selectedOperation.destinationShelterId) ?? null
    : null
  const operationDestinationUnsafe =
    operationDestination !== null &&
    isShelterInActiveThreatZone(operationDestination, threats, phaseIndex, doomIntensity)
  const reassignmentRecommendations =
    selectedLocality && selectedOperation && selectedOperation.remainingCount > 0
      ? getEvacuationShelterRecommendations(
          selectedLocality,
          shelters,
          operations,
          threats,
          roads,
          phaseIndex,
          doomIntensity,
          selectedOperation.remainingCount,
          selectedOperation.id,
        ).filter(
          (recommendation) =>
            recommendation.shelter.id !== selectedOperation.destinationShelterId,
        )
      : []
  const committedCount = selectedLocality
    ? getCommittedEvacuees(operations, selectedLocality.id)
    : 0
  const unassignedNeed = selectedLocality
    ? Math.max(0, selectedLocality.peopleRequiringEvacuation - committedCount)
    : 0
  const aggregate = localities.reduce(
    (total, locality) => ({
      population: total.population + locality.estimatedPopulation,
      affected: total.affected + locality.affectedPopulation,
      required: total.required + locality.peopleRequiringEvacuation,
      moving: total.moving + locality.peopleCurrentlyEvacuating,
      accommodated: total.accommodated + locality.peopleSafelyAccommodated,
      awaiting: total.awaiting + locality.peopleAwaitingAssistance,
    }),
    { population: 0, affected: 0, required: 0, moving: 0, accommodated: 0, awaiting: 0 },
  )
  const orderedLocalities = [...localities].sort(
    (a, b) => Number(b.highPriority) - Number(a.highPriority) || a.locality.localeCompare(b.locality),
  )

  if (!selectedLocality) {
    return <p className="text-[#f08a1c]">POPULATION LOCALITY DATA UNAVAILABLE.</p>
  }

  return (
    <div className="space-y-3 leading-snug">
      <p className="font-pixel text-[8px] text-[#f08a1c]">
        SIMULATED DEMO DATA // NOT VERIFIED CENSUS OR LIVE POPULATION COUNTS
      </p>

      <div className="border-y border-[#3f8fc4]/50 py-2 grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1">
        <p>EST. POPULATION: <span className="text-[#ffe3b0]">{formatCount(aggregate.population)}</span></p>
        <p>AFFECTED: <span className="text-[#f08a1c]">{formatCount(aggregate.affected)}</span></p>
        <p>EVAC NEED: <span className="text-[#ffe3b0]">{formatCount(aggregate.required)}</span></p>
        <p>IN TRANSIT: <span className="text-[#7fc4ee]">{formatCount(aggregate.moving)}</span></p>
        <p>ACCOMMODATED: <span className="text-[#4caf6a]">{formatCount(aggregate.accommodated)}</span></p>
        <p>AWAITING: <span className="text-[#f08a1c]">{formatCount(aggregate.awaiting)}</span></p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            const operationId = onRunDemoScenario()
            if (operationId) {
              onSelectLocality('new-panvel')
              setTargetValue('160')
            }
          }}
          className="pixel-btn-orange px-2.5 py-1 font-pixel text-[8px] cursor-pointer"
        >
          [RUN NEW PANVEL DEMO]
        </button>
        <button
          type="button"
          onClick={onResetDemo}
          className="pixel-btn-cream px-2.5 py-1 font-pixel text-[8px] cursor-pointer"
        >
          [RESET POPULATION DEMO]
        </button>
      </div>

      <div className="border-t border-[#17234a] pt-2">
        <p className="text-[#7fc4ee] mb-1">LOCALITY SIGNALS // SELECT TO INSPECT</p>
        <div className="divide-y divide-[#17234a] border-y border-[#17234a]">
          {orderedLocalities.map((locality, index) => (
            <div
              key={locality.id}
              className={`flex items-center justify-between gap-2 py-1.5 ${
                selectedLocality.id === locality.id ? 'bg-[#0b1230]/70' : ''
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectLocality(locality.id)}
                className="min-w-0 flex-1 text-left cursor-pointer"
              >
                <span className={locality.highPriority ? 'text-[#f08a1c]' : 'text-[#ffe3b0]'}>
                  {String(index + 1).padStart(2, '0')} {locality.locality.toUpperCase()}
                </span>
                <span className="block pl-6 text-slate-300 text-base">
                  AFFECTED {formatCount(locality.affectedPopulation)} / EST. {formatCount(locality.estimatedPopulation)}
                  {' · '}NEED {formatCount(locality.remainingEvacuationCount)}
                </span>
              </button>
              <span className={`shrink-0 text-sm ${THREAT_COLOR[locality.threatSeverity]}`}>
                {locality.threatSeverity}
              </span>
              <button
                type="button"
                onClick={() => onLocateLocality(locality)}
                className="shrink-0 text-[#7fc4ee] underline text-base cursor-pointer"
              >
                [MAP]
              </button>
            </div>
          ))}
        </div>
      </div>

      <section className="space-y-1.5 border-t border-[#3f8fc4]/50 pt-2">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[#ffe3b0]">&gt; {selectedLocality.locality.toUpperCase()}_</p>
            <p className="text-slate-300 text-base">
              REGION: {selectedLocality.region} · THREAT: {selectedLocality.threatSeverity}
            </p>
          </div>
          <p className="text-right text-[#7fc4ee] text-base">
            DENSITY: {formatCount(selectedLocality.estimatedDensityPerKm2)}/KM²
            <br />
            {selectedLocality.highPriority ? 'HIGH PRIORITY' : 'MONITOR'}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-x-3 text-base">
          <p>EST. TOTAL: {formatCount(selectedLocality.estimatedPopulation)}</p>
          <p>AFFECTED: {formatCount(selectedLocality.affectedPopulation)}</p>
          <p>REQUIRING EVAC: {formatCount(selectedLocality.peopleRequiringEvacuation)}</p>
          <p>NEED REMAINING: {formatCount(selectedLocality.remainingEvacuationCount)}</p>
          <p>EVACUATING: {formatCount(selectedLocality.peopleCurrentlyEvacuating)}</p>
          <p>ACCOMMODATED: {formatCount(selectedLocality.peopleSafelyAccommodated)}</p>
          <p>AWAITING: {formatCount(selectedLocality.peopleAwaitingAssistance)}</p>
          <p>UNASSIGNED NEED: {formatCount(unassignedNeed)}</p>
        </div>
        <p className="text-slate-400 text-base">
          ACTIVE DEMO THREATS: {selectedLocality.affectedByThreats.join(' / ') || 'NONE'}
        </p>
      </section>

      <section className="space-y-1.5 border-t border-[#3f8fc4]/50 pt-2">
        <p className="text-[#7fc4ee]">NEW EVACUATION OPERATION // SIMULATED</p>
        <label className="flex items-center justify-between gap-3">
          <span>TARGET EVACUEES</span>
          <input
            aria-label="Evacuation target evacuees"
            type="number"
            min="1"
            max={unassignedNeed}
            value={targetValue}
            onChange={(event) => setTargetValue(event.target.value)}
            className="w-28 bg-[#070c22] border border-[#3f8fc4] px-2 py-1 text-white"
          />
        </label>
        <label className="flex items-center justify-between gap-3">
          <span>DESTINATION</span>
          <select
            aria-label="Evacuation destination shelter"
            value={destinationShelterId}
            onChange={(event) => setDestinationShelterId(event.target.value)}
            className="min-w-0 max-w-[65%] bg-[#070c22] border border-[#3f8fc4] px-2 py-1 text-white"
          >
            {recommendations.map((recommendation) => (
              <option key={recommendation.shelter.id} value={recommendation.shelter.id}>
                {recommendation.shelter.name} · {recommendation.shelter.availableCapacity} FREE
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          disabled={
            !targetIsValid ||
            parsedTarget > unassignedNeed ||
            !destinationShelterId ||
            recommendations.length === 0
          }
          onClick={() => {
            const operationId = onCreateOperation(
              selectedLocality.id,
              destinationShelterId,
              parsedTarget,
            )
            if (operationId) setSelectedOperationId(operationId)
          }}
          className="pixel-btn-cream px-2.5 py-1 font-pixel text-[8px] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          [CREATE OPERATION]
        </button>
        <div className="border-t border-[#17234a] pt-1">
          <p className="text-slate-300 text-base">RECOMMENDED DESTINATIONS // SIMULATED ROUTE ASSESSMENT</p>
          {recommendations.length === 0 ? (
            <>
              <p className="text-[#f08a1c] text-base">
                NO OPEN, SAFE SHELTER HAS {formatCount(recommendationTarget)} UNRESERVED SPACES.
              </p>
              {capacityAlternatives.slice(0, 4).map((recommendation) => {
                const reducedTarget = Math.min(
                  recommendationTarget,
                  unassignedNeed,
                  recommendation.shelter.availableCapacity,
                )
                return (
                  <button
                    key={recommendation.shelter.id}
                    type="button"
                    disabled={reducedTarget < 1}
                    onClick={() => {
                      setDestinationShelterId(recommendation.shelter.id)
                      setTargetValue(String(reducedTarget))
                    }}
                    className="block w-full text-left text-[#7fc4ee] underline py-0.5 cursor-pointer disabled:opacity-40"
                  >
                    [USE {formatCount(reducedTarget)}] {recommendation.shelter.name}
                    {' · '}UP TO {formatCount(recommendation.shelter.availableCapacity)} FREE
                  </button>
                )
              })}
            </>
          ) : (
            recommendations.slice(0, 4).map((recommendation, index) => (
              <button
                key={recommendation.shelter.id}
                type="button"
                onClick={() => setDestinationShelterId(recommendation.shelter.id)}
                className={`block w-full text-left py-1 border-b border-[#17234a] cursor-pointer ${
                  destinationShelterId === recommendation.shelter.id
                    ? 'text-[#ffe3b0]'
                    : 'text-white'
                }`}
              >
                {String(index + 1).padStart(2, '0')} {recommendation.shelter.name}
                <span className="block pl-6 text-slate-300 text-base">
                  {recommendation.distanceKm} KM · {recommendation.shelter.availableCapacity} FREE ·
                  {' '}EXPOSURE {recommendation.threatExposure}
                  {recommendation.blockedRoads.length > 0
                    ? ` · BLOCKED: ${recommendation.blockedRoads.join(', ')}`
                    : recommendation.cautionRoads.length > 0
                      ? ` · CAUTION: ${recommendation.cautionRoads.join(', ')}`
                      : ''}
                </span>
                <span className="block pl-6 text-[#4caf6a] text-base">
                  {recommendation.reasons.join(' · ') || 'CAPACITY AVAILABLE'}
                </span>
              </button>
            ))
          )}
        </div>
      </section>

      <section className="space-y-1.5 border-t border-[#3f8fc4]/50 pt-2">
        <p className="text-[#7fc4ee]">OPERATIONS // NO DOUBLE-COUNTED TARGETS</p>
        {localityOperations.length === 0 ? (
          <p className="text-slate-400">NO OPERATIONS ASSIGNED TO {selectedLocality.locality.toUpperCase()}.</p>
        ) : (
          localityOperations.map((operation, index) => (
            <button
              key={operation.id}
              type="button"
              onClick={() => setSelectedOperationId(operation.id)}
              className={`block w-full text-left border-b border-[#17234a] py-1.5 cursor-pointer ${
                selectedOperation?.id === operation.id ? 'text-[#ffe3b0]' : 'text-white'
              }`}
            >
              {String(index + 1).padStart(2, '0')} {operation.id} · {operation.status}
              <span className="block pl-6 text-slate-300 text-base">
                TARGET {formatCount(operation.targetEvacuees)} · ARRIVED {formatCount(operation.evacuatedCount)}
                {' · '}REMAINING {formatCount(operation.remainingCount)}
              </span>
            </button>
          ))
        )}

        {selectedOperation && (
          <div className="space-y-1.5 pt-1">
            <p className="text-[#ffe3b0]">DESTINATION: {operationDestination?.name ?? 'UNAVAILABLE'}</p>
            {operationDestinationUnsafe && (
              <p role="alert" className="text-[#f08a1c]">
                WARNING: DESTINATION IS IN A SIMULATED THREAT ZONE. PAUSE / REASSIGN BEFORE ARRIVALS.
              </p>
            )}
            {selectedOperation.status === 'PLANNED' || selectedOperation.status === 'PAUSED' ? (
              <button
                type="button"
                onClick={() => onStartOperation(selectedOperation.id)}
                className="pixel-btn-orange px-2 py-1 font-pixel text-[8px] cursor-pointer"
              >
                [{selectedOperation.status === 'PAUSED' ? 'RESUME' : 'START'} OPERATION]
              </button>
            ) : null}
            {selectedOperation.status === 'IN_PROGRESS' && (
              <div className="flex flex-wrap gap-2">
                {selectedOperation.remainingCount > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() => onProcessArrivals(selectedOperation.id)}
                      disabled={operationDestinationUnsafe}
                      className="pixel-btn-cream px-2 py-1 font-pixel text-[8px] cursor-pointer disabled:opacity-40"
                    >
                      [PROCESS ARRIVALS]
                    </button>
                    <button
                      type="button"
                      onClick={() => onPauseOperation(selectedOperation.id)}
                      className="pixel-btn-cream px-2 py-1 font-pixel text-[8px] cursor-pointer"
                    >
                      [PAUSE]
                    </button>
                  </>
                )}
                {selectedOperation.remainingCount === 0 && (
                  <button
                    type="button"
                    onClick={() => onCompleteOperation(selectedOperation.id)}
                    className="pixel-btn-orange px-2 py-1 font-pixel text-[8px] cursor-pointer"
                  >
                    [COMPLETE OPERATION]
                  </button>
                )}
              </div>
            )}
            <button
              type="button"
              onClick={() => onViewOperationRoute(selectedOperation)}
              className="text-[#7fc4ee] underline cursor-pointer"
            >
              [CALCULATE / VIEW ROAD ROUTE]
            </button>
            {selectedOperation.remainingCount > 0 && reassignmentRecommendations.length > 0 && (
              <div className="border-t border-[#17234a] pt-1">
                <p className="text-slate-300 text-base">ALTERNATIVE DESTINATIONS // SIMULATED</p>
                {reassignmentRecommendations.slice(0, 3).map((recommendation) => (
                  <button
                    key={recommendation.shelter.id}
                    type="button"
                    onClick={() =>
                      onReassignDestination(selectedOperation.id, recommendation.shelter.id)
                    }
                    className="block w-full text-left text-[#7fc4ee] underline py-0.5 cursor-pointer"
                  >
                    [REASSIGN] {recommendation.shelter.name} · {recommendation.shelter.availableCapacity} FREE
                    {' · '}EXPOSURE {recommendation.threatExposure}
                    {recommendation.blockedRoads.length > 0
                      ? ` · ROUTE BLOCKED: ${recommendation.blockedRoads.join(', ')}`
                      : recommendation.cautionRoads.length > 0
                        ? ` · ROAD CAUTION: ${recommendation.cautionRoads.join(', ')}`
                        : ''}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {error && (
        <p role="alert" className="border-t border-[#d33a3a] pt-2 text-[#f08a1c]">
          OPERATION ERROR: {error}
        </p>
      )}
    </div>
  )
}
