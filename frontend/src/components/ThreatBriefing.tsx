import React from 'react'
import { Pause, Play, RotateCcw, ShieldAlert, X } from 'lucide-react'
import { DOOM_PHASES, SYSTEM_ANNOUNCEMENTS, ThreatNode } from '../data/intel'

interface ThreatBriefingProps {
  phaseIndex: number
  isPlaying: boolean
  onChangePhase: (idx: number) => void
  onTogglePlay: () => void
  onReset: () => void
  threats: ThreatNode[]
  onFocusThreat: (node: ThreatNode) => void
  onClose: () => void
}

export const ThreatBriefing: React.FC<ThreatBriefingProps> = ({
  phaseIndex,
  isPlaying,
  onChangePhase,
  onTogglePlay,
  onReset,
  threats,
  onFocusThreat,
  onClose,
}) => {
  const phase = DOOM_PHASES[phaseIndex]

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Threat Briefing"
    >
      <div className="pixel-box w-full max-w-xl max-h-[86vh] flex flex-col p-4">
        <div className="flex items-center justify-between pb-2.5 border-b-2 border-[#17234a]">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-[#d33a3a]" />
            <h2 className="font-pixel text-[10px] sm:text-xs text-[#ffe3b0] uppercase">
              Threat Briefing // DOOM Sim
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 bg-[#d33a3a] border-2 border-[#17234a] text-white cursor-pointer"
            aria-label="Close Threat Briefing"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto hud-scroll pr-1 space-y-3 mt-3">
          {/* 5-Phase DOOM Simulation Controls */}
          <div className="p-3 bg-[#070c22] border-2 border-[#17234a] space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-pixel text-[8px] text-[#f08a1c]">{phase.code}</span>
                <h3 className="font-pixel text-[10px] text-white mt-1">{phase.label}</h3>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={onTogglePlay}
                  className="pixel-btn-orange px-2.5 py-1.5 font-pixel text-[8px] inline-flex items-center gap-1 cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                  {isPlaying ? 'Pause' : 'Play'}
                </button>
                <button
                  onClick={onReset}
                  className="pixel-btn-cream px-2.5 py-1.5 font-pixel text-[8px] inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              </div>
            </div>

            <input
              type="range"
              min={0}
              max={DOOM_PHASES.length - 1}
              step={1}
              value={phaseIndex}
              onChange={(e) => onChangePhase(Number(e.target.value))}
              className="w-full accent-[#f08a1c] cursor-pointer"
              aria-label="DOOM Phase Scrubber"
            />

            <div className="flex flex-wrap gap-3 font-retro text-base text-[#7fc4ee]">
              <span>THREAT: <strong className="text-[#ffe3b0]">{phase.threatLevel}</strong></span>
              <span>GRID: <strong className="text-white">{phase.gridIntegrity}%</strong></span>
              <span>RIFT: <strong className="text-[#4caf6a]">{phase.riftEnergy}%</strong></span>
              <span>BREACHED: <strong className="text-[#d33a3a]">{phase.sectorsBreached}/8</strong></span>
            </div>
            <p className="font-retro text-base text-white leading-tight">{phase.fridayAlert}</p>
          </div>

          {/* Active Incidents */}
          <div>
            <p className="font-pixel text-[8px] text-[#7fc4ee] uppercase mb-1.5">
              Active Incidents
            </p>
            <div className="space-y-1.5">
              {threats
                .filter((t) => (t.activateAtPhase ?? 0) <= phaseIndex)
                .map((node) => (
                  <button
                    key={node.id}
                    onClick={() => {
                      onFocusThreat(node)
                      onClose()
                    }}
                    className="w-full text-left p-2 bg-[#070c22] border-2 border-[#17234a] hover:border-[#7fc4ee] cursor-pointer flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-pixel text-[8.5px] text-[#ffe3b0]">{node.name}</p>
                      <p className="font-retro text-sm text-[#7fc4ee]">{node.region}</p>
                    </div>
                    <span className="px-1.5 py-0.5 bg-[#d33a3a] font-pixel text-[7px] text-white shrink-0">
                      {node.verification === 'UNVERIFIED' ? 'UNVERIFIED' : node.severity}
                    </span>
                  </button>
                ))}
            </div>
          </div>

          {/* Broadcasts */}
          <div>
            <p className="font-pixel text-[8px] text-[#7fc4ee] uppercase mb-1.5">
              Emergency Broadcasts
            </p>
            <ul className="space-y-1">
              {SYSTEM_ANNOUNCEMENTS.map((msg, i) => (
                <li key={i} className="p-2 bg-[#070c22] border border-[#17234a] font-retro text-base text-white">
                  &gt; {msg}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
