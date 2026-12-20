import React from 'react'
import {
  AvengerUnit,
  DOOM_PHASES,
  EvacRoute,
  INTEL_DOSSIERS,
  MAP_PRESETS,
  MapLayerKey,
  RoadHazard,
  SAFE_ZONES,
  SYSTEM_ANNOUNCEMENTS,
  ShelterSite,
  ThreatNode,
} from '../data/intel'
import { SosRequest } from '../data/rescue'
import {
  EmergencyBroadcast,
  ManualBroadcastInput,
  NewSurvivorMessage,
  SurvivorMessage,
} from '../data/communications'
import { RetroPanelId } from './NavigationMenu'
import { CatalogLocation } from '../data/panvel'
import { EvaluatedRoute, RoutePoint } from '../services/routing'
import { ActivityLogModule } from './modules/ActivityLogModule'
import { EmergencyModule } from './modules/EmergencyModule'
import { DossierModule } from './modules/DossierModule'
import { AvengersModule } from './modules/AvengersModule'
import { ReportIncidentModule } from './modules/ReportIncidentModule'
import { CommsModule } from './modules/CommsModule'
import { BroadcastCentreModule } from './modules/BroadcastCentreModule'
import { ShelterIntelligenceModule } from './modules/ShelterIntelligenceModule'
import {
  RescueCoordinationModule,
  RescueCoordinationModuleProps,
} from './modules/RescueCoordinationModule'
import {
  PopulationIntelligenceModule,
  PopulationIntelligenceModuleProps,
} from './modules/PopulationIntelligenceModule'

interface InScreenPageProps {
  panel: Exclude<RetroPanelId, 'map'>
  onBackToMap: () => void
  threats: ThreatNode[]
  shelters: ShelterSite[]
  shelterOrigin: RoutePoint | null
  userLocationAvailable: boolean
  roads: RoadHazard[]
  doomIntensity: number
  shelterError: string | null
  onFindNearbyShelters: () => void
  onSetShelterDestination: (shelter: ShelterSite) => void
  onAssignShelterEvacuees: (shelterId: string, count: number) => void
  onResetShelterSimulation: () => void
  roster: AvengerUnit[]
  sosReports: SosRequest[]
  broadcasts: EmergencyBroadcast[]
  survivorMessages: SurvivorMessage[]
  operatorAuthorized: boolean
  onSetOperatorAuthorized: (authorized: boolean) => void
  onCreateBroadcast: (input: ManualBroadcastInput) => string | null
  onSubmitSurvivorMessage: (
    input: NewSurvivorMessage,
    alsoBroadcast: boolean,
  ) => string | null
  onReportSurvivorMessage: (id: string) => void
  onMarkBroadcastRead: (id: string) => void
  onAcknowledgeBroadcast: (id: string) => void
  onRunCommunicationsDemo: () => void
  onResetCommunicationsDemo: () => void
  rescueCoordination: RescueCoordinationModuleProps
  populationCoordination: PopulationIntelligenceModuleProps
  originId: string
  destShelterId: string
  originOptions: RoutePoint[]
  destinationOptions: RoutePoint[]
  panvelLocations: CatalogLocation[]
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
  activeRoutes: EvacRoute[]
  phaseIndex: number
  simPlaying: boolean
  onChangePhase: (idx: number) => void
  onTogglePlay: () => void
  onResetSim: () => void
  onSubmitReport: (
    kind: 'UNVERIFIED' | 'VERIFIED',
    title: string,
    details: string,
  ) => void
  onToggleDeploy: (id: string) => void
  onFocusThreat: (node: ThreatNode) => void
  onFocusShelter: (shelter: ShelterSite) => void
  onFocusHero: (hero: AvengerUnit) => void
  onFocusSos: (sos: SosRequest) => void
  onFocusSafeZone: (lat: number, lng: number) => void
  onCommand: (cmd: string) => string
  layers: Record<MapLayerKey, boolean>
  onToggleLayer: (key: MapLayerKey) => void
  onSelectPreset: (id: string) => void
  onZoomIn: () => void
  onZoomOut: () => void
  onOpenWelcome: () => void
  onReplayBoot: () => void
}

const PROMPTS: Record<Exclude<RetroPanelId, 'map'>, string> = {
  evacuation: 'EVACUATION',
  safe_zones: 'SAFE_ZONES',
  intel: 'THREAT_INTEL',
  avengers: 'AVENGERS_NETWORK',
  sos: 'EMERGENCY_SOS',
  population: 'POPULATION_INTELLIGENCE',
  comms: 'F.R.I.D.A.Y.',
  broadcasts: 'COMMUNICATIONS',
  activity: 'ACTIVITY_LOG',
  briefing: 'DOOM_SIMULATION',
  settings: 'SETTINGS',
}

const LAYER_ITEMS: { key: MapLayerKey; label: string }[] = [
  { key: 'threats', label: 'VERIFIED THREATS' },
  { key: 'unverified', label: 'UNVERIFIED LEADS' },
  { key: 'safeZones', label: 'SAFE ZONES' },
  { key: 'shelters', label: 'EMERGENCY SHELTERS' },
  { key: 'roads', label: 'ROAD HAZARDS' },
  { key: 'routes', label: 'EVACUATION ROUTES' },
  { key: 'avengers', label: 'AVENGERS SIGHTINGS' },
  { key: 'sos', label: 'SOS BEACONS' },
  { key: 'population', label: 'SIMULATED POPULATION DENSITY' },
]

export const InScreenPage: React.FC<InScreenPageProps> = (props) => {
  const { panel, onBackToMap, phaseIndex, simPlaying, threats, shelters, roster, sosReports } = props
  const phase = DOOM_PHASES[phaseIndex]

  return (
    <div className="absolute inset-0 z-10 w-full h-full crt-screen-surface flex flex-col overflow-hidden font-retro text-lg text-white">
      <div className="crt-static-overlay" aria-hidden="true" />

      {/* Minimal Terminal Prompt Header + Pixel X Close */}
      <div className="relative z-10 flex items-center justify-between gap-2 pl-12 sm:pl-14 pr-3 pt-2.5 pb-1.5 border-b border-[#3f8fc4]/35 shrink-0">
        <div className="font-pixel text-[9px] sm:text-[10px] text-[#ffe3b0] tracking-wider truncate">
          &gt; {PROMPTS[panel]}
          <span className="term-cursor text-[#7fc4ee]">_</span>
        </div>

        <button
          type="button"
          onClick={onBackToMap}
          aria-label="Close and return to map"
          title="Return to Map"
          className="px-2 py-0.5 bg-[#0b1230] border-2 border-[#3f8fc4] hover:border-[#ffe3b0] font-pixel text-[8px] text-[#ffe3b0] hover:text-white cursor-pointer shrink-0"
        >
          X
        </button>
      </div>

      {/* Scrollable Terminal Body (constrained to remaining screen height; sticky header stays fixed above) */}
      <div
        tabIndex={0}
        className="relative z-10 flex-1 min-h-0 px-3 sm:px-5 py-3 overflow-y-auto overscroll-contain touch-pan-y hud-scroll focus:outline-none"
      >
        <div className={panel === 'comms' ? 'max-w-3xl h-full' : 'max-w-3xl pb-3'}>
          {panel === 'activity' && (
            <ActivityLogModule
              threats={threats}
              sosReports={sosReports}
              shelters={shelters}
              broadcasts={props.broadcasts}
              phaseIndex={phaseIndex}
              onMarkBroadcastRead={props.onMarkBroadcastRead}
              onAcknowledgeBroadcast={props.onAcknowledgeBroadcast}
              onFocusThreat={(n) => {
                props.onFocusThreat(n)
                onBackToMap()
              }}
              onFocusSos={(s) => {
                props.onFocusSos(s)
                onBackToMap()
              }}
              onFocusShelter={(sh) => {
                props.onFocusShelter(sh)
                onBackToMap()
              }}
            />
          )}

          {panel === 'broadcasts' && (
            <BroadcastCentreModule
              broadcasts={props.broadcasts}
              survivorMessages={props.survivorMessages}
              operatorAuthorized={props.operatorAuthorized}
              onSetOperatorAuthorized={props.onSetOperatorAuthorized}
              onCreateBroadcast={props.onCreateBroadcast}
              onSubmitSurvivorMessage={props.onSubmitSurvivorMessage}
              onReportSurvivorMessage={props.onReportSurvivorMessage}
              onMarkBroadcastRead={props.onMarkBroadcastRead}
              onAcknowledgeBroadcast={props.onAcknowledgeBroadcast}
              onRunDemo={props.onRunCommunicationsDemo}
              onResetDemo={props.onResetCommunicationsDemo}
            />
          )}

          {panel === 'evacuation' && (
            <EmergencyModule
              shelters={shelters}
              originOptions={props.originOptions}
              destinationOptions={props.destinationOptions}
              panvelLocations={props.panvelLocations}
              selectedOriginId={props.originId}
              selectedDestId={props.destShelterId}
              onChangeOrigin={props.onChangeOrigin}
              onChangeDest={props.onChangeDest}
              onPickOriginOnMap={props.onPickOriginOnMap}
              onPickDestOnMap={props.onPickDestOnMap}
              onSelectCatalogOrigin={props.onSelectCatalogOrigin}
              onSelectCatalogDest={props.onSelectCatalogDest}
              onFocusPanvelRegion={props.onFocusPanvelRegion}
              onCalculateRoute={props.onCalculateRoute}
              onClearRoute={props.onClearRoute}
              onViewRouteOnMap={props.onViewRouteOnMap}
              onSelectRoute={props.onSelectRoute}
              calculatedRoutes={props.calculatedRoutes}
              selectedRouteId={props.selectedRouteId}
              routeLoading={props.routeLoading}
              routeError={props.routeError}
              recalcNotice={props.recalcNotice}
              activeOrigin={props.activeOrigin}
              activeDestination={props.activeDestination}
              shelterOrigin={props.shelterOrigin}
              doomIntensity={props.doomIntensity}
              threats={threats}
              roads={props.roads}
              userLocationAvailable={props.userLocationAvailable}
              shelterError={props.shelterError}
              onFindNearbyShelters={props.onFindNearbyShelters}
              onSetShelterDestination={props.onSetShelterDestination}
              onAssignShelterEvacuees={props.onAssignShelterEvacuees}
              onResetShelterSimulation={props.onResetShelterSimulation}
              phaseIndex={phaseIndex}
              rescueCoordination={props.rescueCoordination}
              onFocusShelter={(sh) => {
                props.onFocusShelter(sh)
                onBackToMap()
              }}
            />
          )}

          {panel === 'safe_zones' && (
            <div className="space-y-4 leading-snug">
              <ShelterIntelligenceModule
                shelters={shelters}
                origin={props.shelterOrigin}
                userLocationAvailable={props.userLocationAvailable}
                threats={threats}
                roads={props.roads}
                phaseIndex={phaseIndex}
                doomIntensity={props.doomIntensity}
                simulationError={props.shelterError}
                onFindNearby={props.onFindNearbyShelters}
                onLocateShelter={(shelter) => {
                  props.onFocusShelter(shelter)
                  onBackToMap()
                }}
                onSetDestination={props.onSetShelterDestination}
                onAssignEvacuees={props.onAssignShelterEvacuees}
                onResetSimulation={props.onResetShelterSimulation}
              />

              <div className="border-t border-[#17234a] pt-2 space-y-2">
                <p className="text-[#7fc4ee]">SIMULATED SAFE ZONE RECORDS: {SAFE_ZONES.length}</p>
                {SAFE_ZONES.map((zone, idx) => (
                  <div key={zone.id} className="border-b border-[#17234a] pb-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#ffe3b0]">
                        0{idx + 1} &nbsp;{zone.name.toUpperCase()}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          props.onFocusSafeZone(zone.lat, zone.lng)
                          onBackToMap()
                        }}
                        className="text-[#7fc4ee] hover:text-white underline cursor-pointer text-base"
                      >
                        [LOCATE]
                      </button>
                    </div>
                    <p className="pl-6 text-[#4caf6a]">STATUS: SIMULATED</p>
                    <p className="pl-6 text-slate-300">AGENCY LABEL: {zone.agency.toUpperCase()} (SIMULATED)</p>
                    <p className="pl-6 text-slate-400">RADIUS: {zone.radiusMeters}M</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {panel === 'intel' && <DossierModule dossiers={INTEL_DOSSIERS} />}

          {panel === 'avengers' && (
            <AvengersModule
              roster={roster}
              onToggleDeploy={props.onToggleDeploy}
              onFocusHero={(h) => {
                props.onFocusHero(h)
                onBackToMap()
              }}
            />
          )}

          {panel === 'sos' && (
            <div className="space-y-4">
              <RescueCoordinationModule {...props.rescueCoordination} />
              <details className="border-t border-[#3f8fc4]/35 pt-2">
                <summary className="text-[#7fc4ee] cursor-pointer">
                  [OPEN_THREAT_REPORT_INTAKE]
                </summary>
                <div className="pt-2">
                  <ReportIncidentModule
                    onSubmitReport={props.onSubmitReport}
                    recentReports={sosReports}
                    onFocusSos={(s) => {
                      props.onFocusSos(s)
                      onBackToMap()
                    }}
                  />
                </div>
              </details>
            </div>
          )}

          {panel === 'population' && (
            <PopulationIntelligenceModule {...props.populationCoordination} />
          )}

          {panel === 'comms' && (
            <CommsModule onCommand={props.onCommand} doomIntensity={phase.intensity} />
          )}

          {panel === 'briefing' && (
            <div className="space-y-3 leading-snug">
              <div className="space-y-1">
                <p>
                  GLOBAL THREAT LEVEL:{' '}
                  <span className={phaseIndex >= 2 ? 'text-[#d33a3a]' : 'text-[#f08a1c]'}>
                    {phase.threatLevel}
                  </span>
                </p>
                <p className="text-[#7fc4ee]">
                  PHASE: {phase.code} — {phase.label}
                </p>
                <p>
                  STARK GRID: <span className="text-[#ffe3b0]">{phase.gridIntegrity}%</span> &nbsp;|&nbsp;
                  RIFT ENERGY: <span className="text-[#4caf6a]">{phase.riftEnergy}%</span> &nbsp;|&nbsp;
                  BREACHED: <span className="text-[#d33a3a]">{phase.sectorsBreached}/8</span>
                </p>
                <p className="text-slate-300">{phase.fridayAlert}</p>
              </div>

              <div className="flex flex-wrap items-center gap-3 py-2 border-y border-[#3f8fc4]/35">
                <button
                  type="button"
                  onClick={props.onTogglePlay}
                  className="text-[#f08a1c] hover:text-white underline cursor-pointer"
                >
                  [{simPlaying ? 'PAUSE' : 'PLAY_SIM'}]
                </button>
                <button
                  type="button"
                  onClick={props.onResetSim}
                  className="text-[#7fc4ee] hover:text-white underline cursor-pointer"
                >
                  [RESET_GRID]
                </button>
                <input
                  type="range"
                  min={0}
                  max={DOOM_PHASES.length - 1}
                  step={1}
                  value={phaseIndex}
                  onChange={(e) => props.onChangePhase(Number(e.target.value))}
                  className="flex-1 min-w-[140px] accent-[#f08a1c] cursor-pointer"
                  aria-label="DOOM Phase Scrubber"
                />
              </div>

              <p className="text-[#7fc4ee]">ACTIVE INCIDENTS:</p>
              <div className="space-y-1.5">
                {threats
                  .filter((t) => (t.activateAtPhase ?? 0) <= phaseIndex)
                  .map((node, i) => (
                    <div key={node.id} className="flex items-center justify-between gap-2">
                      <span>
                        0{i + 1} &nbsp;{node.name.toUpperCase()} —{' '}
                        <span className="text-[#d33a3a]">
                          {node.verification === 'UNVERIFIED' ? 'UNVERIFIED' : node.severity}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          props.onFocusThreat(node)
                          onBackToMap()
                        }}
                        className="text-[#7fc4ee] hover:text-white underline cursor-pointer shrink-0"
                      >
                        [MAP]
                      </button>
                    </div>
                  ))}
              </div>

              <p className="text-[#7fc4ee] pt-2">----------------------------------------</p>
              <div className="space-y-0.5 text-slate-300 text-base">
                {SYSTEM_ANNOUNCEMENTS.map((msg, i) => (
                  <p key={i}>&gt; {msg}</p>
                ))}
              </div>
            </div>
          )}

          {panel === 'settings' && (
            <div className="space-y-4 leading-snug">
              <p className="text-[#7fc4ee]">OPERATIONAL MAP LAYERS:</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5">
                {LAYER_ITEMS.map((item) => (
                  <label key={item.key} className="flex items-center justify-between cursor-pointer border-b border-[#17234a] pb-1">
                    <span>{item.label}</span>
                    <input
                      type="checkbox"
                      checked={props.layers[item.key]}
                      onChange={() => props.onToggleLayer(item.key)}
                      className="w-4 h-4 accent-[#f08a1c] cursor-pointer"
                    />
                  </label>
                ))}
              </div>

              <p className="text-[#7fc4ee]">----------------------------------------</p>
              <div className="flex flex-wrap gap-3">
                {MAP_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      props.onSelectPreset(p.id)
                      onBackToMap()
                    }}
                    className="text-[#ffe3b0] hover:text-white underline cursor-pointer"
                  >
                    [{p.label}]
                  </button>
                ))}
                <button type="button" onClick={props.onZoomIn} className="text-[#7fc4ee] hover:text-white underline cursor-pointer">
                  [ZOOM+]
                </button>
                <button type="button" onClick={props.onZoomOut} className="text-[#7fc4ee] hover:text-white underline cursor-pointer">
                  [ZOOM-]
                </button>
              </div>

              <div className="flex flex-wrap gap-4 pt-2 border-t border-[#17234a]">
                <button type="button" onClick={props.onOpenWelcome} className="text-[#ffe3b0] hover:text-white underline cursor-pointer">
                  [BRIEFING_GUIDE]
                </button>
                <button type="button" onClick={props.onReplayBoot} className="text-[#f08a1c] hover:text-white underline cursor-pointer">
                  [REPLAY_BOOT]
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
