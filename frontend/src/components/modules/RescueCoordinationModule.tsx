import React, { useMemo, useState } from 'react'
import {
  RescueTeam,
  SosCategory,
  SosRequest,
  SosSeverity,
  SosStatus,
} from '../../data/rescue'
import { RoadHazard, ThreatNode } from '../../data/intel'
import { EvaluatedRoute } from '../../services/routing'
import {
  RescueTeamRecommendation,
  SosDraft,
  recommendRescueTeams,
} from '../../services/rescueCoordination'

export interface RescueCoordinationModuleProps {
  requests: SosRequest[]
  teams: RescueTeam[]
  selectedRequestId: string | null
  draft: SosDraft
  error: string | null
  locating: boolean
  phaseIndex: number
  doomIntensity: number
  threats: ThreatNode[]
  roads: RoadHazard[]
  route: EvaluatedRoute | null
  routeLoading: boolean
  routeError: string | null
  recalcNotice: string | null
  onChangeDraft: (draft: SosDraft) => void
  onUseCurrentLocation: () => void
  onPickMapLocation: () => void
  onCreateRequest: () => void
  onRunDemo: () => void
  onResetDemo: () => void
  onSelectRequest: (id: string) => void
  onFocusRequest: (request: SosRequest) => void
  onAdvanceRequest: (id: string, status: SosStatus) => void
  onDispatchTeam: (requestId: string, teamId: string) => void
  onRecalculateRoute: (request: SosRequest) => void
}

const CATEGORIES: SosCategory[] = ['MEDICAL', 'TRAPPED', 'FOOD & WATER', 'EVACUATION', 'OTHER']
const SEVERITIES: SosSeverity[] = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW']
const STATUSES: (SosStatus | 'ALL' | 'ACTIVE')[] = [
  'ACTIVE',
  'ALL',
  'RECEIVED',
  'ACKNOWLEDGED',
  'TEAM DISPATCHED',
  'RESCUE IN PROGRESS',
  'RESOLVED',
]

const severityClass: Record<SosSeverity, string> = {
  CRITICAL: 'text-[#d33a3a]',
  HIGH: 'text-[#f08a1c]',
  MEDIUM: 'text-[#ffe3b0]',
  LOW: 'text-[#4caf6a]',
}

function formatTime(value: string): string {
  return new Date(value).toLocaleString()
}

export const RescueCoordinationModule: React.FC<RescueCoordinationModuleProps> = ({
  requests,
  teams,
  selectedRequestId,
  draft,
  error,
  locating,
  phaseIndex,
  doomIntensity,
  threats,
  roads,
  route,
  routeLoading,
  routeError,
  recalcNotice,
  onChangeDraft,
  onUseCurrentLocation,
  onPickMapLocation,
  onCreateRequest,
  onRunDemo,
  onResetDemo,
  onSelectRequest,
  onFocusRequest,
  onAdvanceRequest,
  onDispatchTeam,
  onRecalculateRoute,
}) => {
  const [severityFilter, setSeverityFilter] = useState<SosSeverity | 'ALL'>('ALL')
  const [statusFilter, setStatusFilter] = useState<SosStatus | 'ALL' | 'ACTIVE'>('ACTIVE')
  const [pendingDispatchTeamId, setPendingDispatchTeamId] = useState<string | null>(null)

  const visibleRequests = useMemo(
    () =>
      requests
        .filter((request) => severityFilter === 'ALL' || request.severity === severityFilter)
        .filter((request) =>
          statusFilter === 'ALL'
            ? true
            : statusFilter === 'ACTIVE'
              ? request.status !== 'RESOLVED'
              : request.status === statusFilter,
        )
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [requests, severityFilter, statusFilter],
  )
  const selectedRequest =
    visibleRequests.find((request) => request.id === selectedRequestId) ??
    visibleRequests[0] ??
    null
  const recommendations = useMemo<RescueTeamRecommendation[]>(
    () =>
      selectedRequest?.status === 'ACKNOWLEDGED'
        ? recommendRescueTeams(selectedRequest, teams, phaseIndex, doomIntensity, threats, roads)
        : [],
    [selectedRequest, teams, phaseIndex, doomIntensity, threats, roads],
  )
  const assignedTeam = selectedRequest?.assignedTeamId
    ? teams.find((team) => team.id === selectedRequest.assignedTeamId) ?? null
    : null
  const draftLocation = draft.location

  const updateDraft = <K extends keyof typeof draft>(key: K, value: (typeof draft)[K]) => {
    onChangeDraft({ ...draft, [key]: value })
  }

  const confirmDispatch = () => {
    if (!selectedRequest || !pendingDispatchTeamId) return
    onDispatchTeam(selectedRequest.id, pendingDispatchTeamId)
    setPendingDispatchTeamId(null)
  }
  const selectRequest = (id: string) => {
    setPendingDispatchTeamId(null)
    onSelectRequest(id)
  }
  const resetDemo = () => {
    setSeverityFilter('ALL')
    setStatusFilter('ALL')
    setPendingDispatchTeamId(null)
    onResetDemo()
  }
  const runDemo = () => {
    setSeverityFilter('ALL')
    setStatusFilter('ALL')
    setPendingDispatchTeamId(null)
    onRunDemo()
  }

  return (
    <div className="space-y-3 leading-snug">
      <div className="space-y-1 border-b border-[#17234a] pb-2">
        <p className="text-[#ffe3b0]">&gt; SOS_AND_RESCUE_COORDINATION<span className="term-cursor text-[#7fc4ee]">_</span></p>
        <p className="text-[#f08a1c]">SIMULATED DISPATCH ONLY — NO EMERGENCY SERVICE IS CONTACTED.</p>
        <p className="text-slate-400 text-base">Requests are local to this demo. All rescue teams and assessments are simulated.</p>
      </div>

      <div className="space-y-2 border-b border-[#3f8fc4]/35 pb-3">
        <p className="text-[#7fc4ee]">NEW SOS REQUEST:</p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onUseCurrentLocation}
            disabled={locating}
            className="text-[#ffe3b0] hover:text-white underline cursor-pointer disabled:opacity-50"
          >
            [{locating ? 'LOCATING...' : 'USE_CURRENT_GPS'}]
          </button>
          <button
            type="button"
            onClick={onPickMapLocation}
            className="text-[#f08a1c] hover:text-white underline cursor-pointer"
          >
            [PICK_ON_MAP]
          </button>
          <span className="text-slate-300">
            {draftLocation
              ? `LOCATION: ${draftLocation.label} (${draftLocation.lat.toFixed(5)}, ${draftLocation.lng.toFixed(5)})`
              : 'LOCATION REQUIRED'}
          </span>
        </div>
        <input
          value={draft.caller}
          onChange={(event) => updateDraft('caller', event.target.value)}
          maxLength={80}
          placeholder="REPORTER / CALLSIGN (OPTIONAL)"
          className="w-full bg-[#070c22] border border-[#3f8fc4] px-2 py-1 text-white placeholder-[#5f9ec7]"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <label className="text-[#7fc4ee]">
            CATEGORY
            <select
              value={draft.category}
              onChange={(event) => updateDraft('category', event.target.value as SosCategory)}
              className="mt-1 w-full bg-[#070c22] border border-[#3f8fc4] px-2 py-1 text-white"
            >
              {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
            </select>
          </label>
          <label className="text-[#7fc4ee]">
            SEVERITY
            <select
              value={draft.severity}
              onChange={(event) => updateDraft('severity', event.target.value as SosSeverity)}
              className="mt-1 w-full bg-[#070c22] border border-[#3f8fc4] px-2 py-1 text-white"
            >
              {SEVERITIES.map((severity) => <option key={severity}>{severity}</option>)}
            </select>
          </label>
        </div>
        <textarea
          value={draft.description}
          onChange={(event) => updateDraft('description', event.target.value)}
          rows={2}
          maxLength={240}
          required
          placeholder="SHORT SITUATION DESCRIPTION (REQUIRED)"
          className="w-full bg-[#070c22] border border-[#3f8fc4] px-2 py-1 text-white placeholder-[#5f9ec7] resize-y"
        />
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          <button
            type="button"
            onClick={onCreateRequest}
            disabled={!draftLocation}
            className="text-[#4caf6a] hover:text-white underline cursor-pointer disabled:opacity-50"
          >
            [TRANSMIT_LOCAL_SOS]
          </button>
          <button type="button" onClick={runDemo} className="text-[#ffe3b0] hover:text-white underline cursor-pointer">
            [RUN_PILLAI_MEDICAL_DEMO]
          </button>
          <button type="button" onClick={resetDemo} className="text-[#f08a1c] hover:text-white underline cursor-pointer">
            [RESET_SOS_DEMO]
          </button>
        </div>
        {error && <p role="alert" className="text-[#d33a3a]">{error}</p>}
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-base">
          <label className="text-[#7fc4ee]">
            SEVERITY
            <select
              value={severityFilter}
              onChange={(event) => setSeverityFilter(event.target.value as SosSeverity | 'ALL')}
              className="ml-1 bg-[#070c22] border border-[#3f8fc4] px-1 py-0.5 text-white"
            >
              <option value="ALL">ALL</option>
              {SEVERITIES.map((severity) => <option key={severity}>{severity}</option>)}
            </select>
          </label>
          <label className="text-[#7fc4ee]">
            STATUS
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as SosStatus | 'ALL' | 'ACTIVE')}
              className="ml-1 bg-[#070c22] border border-[#3f8fc4] px-1 py-0.5 text-white"
            >
              {STATUSES.map((status) => <option key={status}>{status}</option>)}
            </select>
          </label>
          <span className="text-slate-400">HISTORY RETAINED: {requests.length}</span>
        </div>
        {visibleRequests.length === 0 && <p className="text-slate-400">NO REQUESTS MATCH FILTERS.</p>}
        {visibleRequests.map((request, index) => (
          <div key={request.id} className="border-b border-[#17234a] pb-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => selectRequest(request.id)}
                className="text-left text-[#ffe3b0] hover:text-white underline cursor-pointer"
              >
                {String(index + 1).padStart(2, '0')} {request.id} — {request.caller}
              </button>
              <span className={severityClass[request.severity]}>{request.severity} · {request.status}</span>
            </div>
            <p className="pl-5 text-slate-300">{request.category} — {request.description}</p>
            <p className="pl-5 text-slate-400 text-base">
              {formatTime(request.createdAt)} · {request.locationSource} · {request.lat.toFixed(4)}, {request.lng.toFixed(4)}
            </p>
            <button
              type="button"
              onClick={() => onFocusRequest(request)}
              className="ml-5 text-[#7fc4ee] hover:text-white underline cursor-pointer text-base"
            >
              [LOCATE_ON_MAP]
            </button>
          </div>
        ))}
      </div>

      {selectedRequest && (
        <div className="space-y-2 border-t border-[#3f8fc4]/35 pt-2">
          <p className="text-[#ffe3b0]">&gt; SELECTED REQUEST: {selectedRequest.id}</p>
          <p className="text-slate-300">
            {selectedRequest.severity} {selectedRequest.category} — {selectedRequest.status}
          </p>
          <p className="text-slate-300">{selectedRequest.description}</p>
          {assignedTeam && (
            <p className="text-[#7fc4ee]">
              ASSIGNED: {assignedTeam.name} ({assignedTeam.locality}) — SIMULATED
            </p>
          )}

          {selectedRequest.status === 'RECEIVED' && (
            <button
              type="button"
              onClick={() => onAdvanceRequest(selectedRequest.id, 'ACKNOWLEDGED')}
              className="text-[#4caf6a] hover:text-white underline cursor-pointer"
            >
              [ACKNOWLEDGE_REQUEST]
            </button>
          )}

          {selectedRequest.status === 'ACKNOWLEDGED' && (
            <div className="space-y-1">
              <p className="text-[#7fc4ee]">TEAM MATCHES — REQUIRED CAPABILITY:</p>
              {recommendations.length === 0 && <p className="text-[#f08a1c]">NO AVAILABLE TEAM MATCHES THIS CAPABILITY.</p>}
              {recommendations.map((recommendation) => (
                <div key={recommendation.team.id} className="border-b border-[#17234a] pb-1.5">
                  <p className="text-[#ffe3b0]">
                    {recommendation.team.name} — {recommendation.distanceKm.toFixed(2)} KM · MATCH {recommendation.suitabilityScore}/100
                  </p>
                  <p className="pl-4 text-slate-300">
                    {recommendation.team.locality} · {recommendation.team.capabilities.join(', ')} · THREAT {recommendation.exposure} (SIMULATED)
                  </p>
                  <p className="pl-4 text-[#7fc4ee]">{recommendation.warnings.join(' · ')}</p>
                  {pendingDispatchTeamId === recommendation.team.id ? (
                    <div className="pl-4 flex gap-4">
                      <button type="button" onClick={confirmDispatch} className="text-[#d33a3a] hover:text-white underline cursor-pointer">
                        [CONFIRM_SIMULATED_DISPATCH]
                      </button>
                      <button type="button" onClick={() => setPendingDispatchTeamId(null)} className="text-slate-300 hover:text-white underline cursor-pointer">
                        [CANCEL]
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPendingDispatchTeamId(recommendation.team.id)}
                      className="ml-4 text-[#f08a1c] hover:text-white underline cursor-pointer"
                    >
                      [DISPATCH_TEAM]
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {selectedRequest.status === 'TEAM DISPATCHED' && (
            <button
              type="button"
              onClick={() => onAdvanceRequest(selectedRequest.id, 'RESCUE IN PROGRESS')}
              className="text-[#f08a1c] hover:text-white underline cursor-pointer"
            >
              [MARK_RESCUE_IN_PROGRESS]
            </button>
          )}
          {selectedRequest.status === 'RESCUE IN PROGRESS' && (
            <button
              type="button"
              onClick={() => onAdvanceRequest(selectedRequest.id, 'RESOLVED')}
              className="text-[#4caf6a] hover:text-white underline cursor-pointer"
            >
              [RESOLVE_AND_RELEASE_TEAM]
            </button>
          )}

          {assignedTeam && selectedRequest.status !== 'RESOLVED' && (
            <div className="space-y-1 border-t border-[#17234a] pt-2">
              <p className="text-[#7fc4ee]">TEAM ROAD ROUTE — OSRM + SIMULATED THREAT/ROAD ASSESSMENT</p>
              <div className="flex flex-wrap gap-4">
                <button
                  type="button"
                  onClick={() => onRecalculateRoute(selectedRequest)}
                  disabled={routeLoading}
                  className="text-[#ffe3b0] hover:text-white underline cursor-pointer disabled:opacity-50"
                >
                  [{routeLoading ? 'CALCULATING...' : 'RECALCULATE_ROUTE'}]
                </button>
                <button
                  type="button"
                  onClick={() => onFocusRequest(selectedRequest)}
                  className="text-[#7fc4ee] hover:text-white underline cursor-pointer"
                >
                  [VIEW_ROUTE_ON_MAP]
                </button>
              </div>
              {route && (
                <>
                  <p className="text-[#ffe3b0]">
                    {route.distanceKm} KM · {route.durationMin} MIN · {route.status} · EXPOSURE {route.exposure}
                  </p>
                  {route.warnings.map((warning) => <p key={warning} className="text-[#f08a1c]">! {warning}</p>)}
                </>
              )}
              {routeError && <p role="alert" className="text-[#d33a3a]">ROUTE WARNING: {routeError}</p>}
              {recalcNotice && <p className="text-[#f08a1c]">{recalcNotice}</p>}
            </div>
          )}

          <div className="border-t border-[#17234a] pt-2">
            <p className="text-[#7fc4ee]">TIMESTAMPED ACTIVITY HISTORY:</p>
            {selectedRequest.history.map((entry, index) => (
              <p key={`${entry.at}-${entry.status}-${index}`} className="pl-3 text-slate-300 text-base">
                {formatTime(entry.at)} — {entry.status}: {entry.note}
              </p>
            ))}
          </div>
        </div>
      )}

      <div className="border-t border-[#17234a] pt-2">
        <p className="text-[#7fc4ee]">SIMULATED RESCUE TEAM AVAILABILITY: {teams.filter((team) => team.availability === 'AVAILABLE').length}/{teams.length} AVAILABLE</p>
        <p className="text-slate-400 text-base">
          {teams.map((team) => `${team.locality}: ${team.availability}`).join(' · ')}
        </p>
      </div>
    </div>
  )
}
