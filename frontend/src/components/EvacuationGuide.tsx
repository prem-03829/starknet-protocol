import React from 'react'
import { ShieldCheck, X } from 'lucide-react'
import {
  EVAC_ORIGINS,
  EvacRoute,
  SAFE_ZONES,
  ShelterSite,
} from '../data/intel'

interface EvacuationGuideProps {
  shelters: ShelterSite[]
  originId: string
  destShelterId: string
  onChangeOrigin: (id: string) => void
  onChangeDest: (id: string) => void
  activeRoutes: EvacRoute[]
  phaseIndex: number
  onFocusShelter: (shelter: ShelterSite) => void
  onClose: () => void
}

export const EvacuationGuide: React.FC<EvacuationGuideProps> = ({
  shelters,
  originId,
  destShelterId,
  onChangeOrigin,
  onChangeDest,
  activeRoutes,
  phaseIndex,
  onFocusShelter,
  onClose,
}) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-4"
    role="dialog"
    aria-modal="true"
    aria-label="Evacuation Guide"
  >
    <div className="pixel-box w-full max-w-xl max-h-[86vh] flex flex-col p-4">
      <div className="flex items-center justify-between pb-2.5 border-b-2 border-[#17234a]">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#4caf6a]" />
          <h2 className="font-pixel text-[10px] sm:text-xs text-[#ffe3b0] uppercase">
            Evacuation Guide
          </h2>
        </div>
        <button
          onClick={onClose}
          className="p-1 bg-[#d33a3a] border-2 border-[#17234a] text-white cursor-pointer"
          aria-label="Close Evacuation Guide"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto hud-scroll pr-1 space-y-3 mt-3">
        {/* Route Planner */}
        <div className="p-3 bg-[#070c22] border-2 border-[#17234a] space-y-2">
          <p className="font-pixel text-[8px] text-[#7fc4ee] uppercase">Route Planner (Simulated)</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <select
              value={originId}
              onChange={(e) => onChangeOrigin(e.target.value)}
              className="bg-[#0b1230] border-2 border-[#3f8fc4] px-2 py-1.5 font-retro text-base text-white"
            >
              {EVAC_ORIGINS.map((o) => (
                <option key={o.id} value={o.id}>
                  FROM: {o.name}
                </option>
              ))}
            </select>
            <select
              value={destShelterId}
              onChange={(e) => onChangeDest(e.target.value)}
              className="bg-[#0b1230] border-2 border-[#3f8fc4] px-2 py-1.5 font-retro text-base text-white"
            >
              {shelters.map((s) => (
                <option key={s.id} value={s.id}>
                  TO: {s.name}
                </option>
              ))}
            </select>
          </div>

          {activeRoutes.length === 0 ? (
            <p className="font-retro text-base text-[#ffe3b0]">
              Try Bank → King&apos;s Cross, Greenwich → Stratford, or Soho → Battersea to view active routes.
            </p>
          ) : (
            activeRoutes.map((route) => {
              const closed = phaseIndex >= route.compromisedAtPhase
              return (
                <div
                  key={route.id}
                  className={`p-2 border-2 ${
                    closed ? 'border-[#d33a3a] bg-[#2a0b0b]' : 'border-[#4caf6a] bg-[#0d2a18]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-pixel text-[8px] text-white">
                      {route.mode}: {route.label}
                    </span>
                    <span className="font-pixel text-[7px] px-1.5 py-0.5 bg-[#0b1230] text-[#ffe3b0]">
                      {closed ? 'BLOCKED' : `${route.etaMin} MIN`}
                    </span>
                  </div>
                  <p className="font-retro text-base text-slate-200 mt-0.5">{route.safetyNote}</p>
                </div>
              )
            })
          )}
        </div>

        {/* Shelters */}
        <div>
          <p className="font-pixel text-[8px] text-[#7fc4ee] uppercase mb-1.5">
            Available Shelters (Click to Focus)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {shelters.map((s) => {
              return (
                <button
                  key={s.id}
                  onClick={() => {
                    onFocusShelter(s)
                    onClose()
                  }}
                  className="text-left p-2.5 bg-[#070c22] border-2 border-[#17234a] hover:border-[#7fc4ee] cursor-pointer"
                >
                  <p className="font-pixel text-[8px] text-[#ffe3b0]">{s.name}</p>
                  <p className="font-retro text-base text-white mt-0.5">
                    SIMULATED {s.status} &bull; {s.occupancy}/{s.totalCapacity} &bull; {s.availableCapacity} AVAILABLE
                  </p>
                  <p className="font-retro text-sm text-[#7fc4ee]">
                    {s.locality} · FACILITIES SIMULATED
                  </p>
                </button>
              )
            })}
          </div>
        </div>

        {/* Safe Zones & Guidance */}
        <div>
          <p className="font-pixel text-[8px] text-[#7fc4ee] uppercase mb-1.5">
            Simulated Safe Zones &amp; Guidance
          </p>
          <div className="space-y-1.5">
            {SAFE_ZONES.map((z) => (
              <div key={z.id} className="p-2 bg-[#070c22] border-2 border-[#17234a]">
                <p className="font-pixel text-[8px] text-[#4caf6a]">{z.name}</p>
                <p className="font-retro text-base text-white">{z.notes}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  </div>
)
