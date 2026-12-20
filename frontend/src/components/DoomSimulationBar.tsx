import React from 'react'
import { DOOM_PHASES } from '../data/intel'
import { DoomCrest } from './BrandLogos'
import { Pause, Play, RotateCcw, ShieldCheck } from 'lucide-react'

interface DoomSimulationBarProps {
  phaseIndex: number
  isPlaying: boolean
  onChangePhase: (index: number) => void
  onTogglePlay: () => void
  onReset: () => void
}

export const DoomSimulationBar: React.FC<DoomSimulationBarProps> = ({
  phaseIndex,
  isPlaying,
  onChangePhase,
  onTogglePlay,
  onReset,
}) => {
  const phase = DOOM_PHASES[phaseIndex]
  const isDoom = phaseIndex >= 2

  return (
    <div className="hud-panel-strong hud-corners w-full max-w-3xl mx-auto px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-2.5">
        <div className="flex items-center gap-2.5">
          <DoomCrest
            className={`w-6 h-6 transition-colors ${isDoom ? 'text-emerald-400 doom-glitch' : 'text-cyan-300'}`}
          />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono-tech text-[10px] tracking-[0.2em] text-[var(--accent)]">
                {phase.code}
              </span>
              <span className="font-display text-xs sm:text-sm font-bold tracking-[0.18em] text-white">
                {phase.label}
              </span>
            </div>
            <p className="text-[11px] text-slate-300/90 leading-tight mt-0.5 hidden sm:block">
              {phase.fridayAlert}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onTogglePlay}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 font-mono-tech text-[10px] uppercase tracking-wider border transition-all cursor-pointer ${
              isPlaying
                ? 'border-amber-400/70 bg-amber-500/15 text-amber-200'
                : 'border-[var(--accent)] bg-[rgba(var(--accent-rgb),0.18)] text-white hover:bg-[rgba(var(--accent-rgb),0.3)]'
            }`}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isPlaying ? 'Pause' : phaseIndex === 0 ? 'Simulate DOOM' : 'Resume'}
          </button>

          {phaseIndex > 0 && (
            <button
              onClick={onReset}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 font-mono-tech text-[10px] uppercase tracking-wider border border-white/20 text-slate-200 hover:border-cyan-400/60 hover:text-cyan-200 transition-colors cursor-pointer"
              title="Restore Stark Defense Grid"
            >
              {phaseIndex === 4 ? (
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-300" />
              ) : (
                <RotateCcw className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">Restore</span>
            </button>
          )}
        </div>
      </div>

      {/* Phase scrubber + live metrics */}
      <div className="flex items-center gap-3">
        <input
          type="range"
          min={0}
          max={DOOM_PHASES.length - 1}
          step={1}
          value={phaseIndex}
          onChange={(e) => onChangePhase(Number(e.target.value))}
          className="doom-slider flex-1"
          aria-label="DOOM Simulation Phase Scrubber"
        />
        <div className="flex items-center gap-3 font-mono-tech text-[10px] shrink-0">
          <span className="text-slate-400">
            GRID <strong className={phase.gridIntegrity < 40 ? 'text-rose-400' : 'text-cyan-300'}>{phase.gridIntegrity}%</strong>
          </span>
          <span className="hidden sm:inline text-slate-400">
            RIFT <strong className="text-emerald-400">{phase.riftEnergy}%</strong>
          </span>
          <span className="hidden md:inline text-slate-400">
            BREACHED <strong className={phase.sectorsBreached > 3 ? 'text-rose-400' : 'text-amber-300'}>{phase.sectorsBreached}/8</strong>
          </span>
        </div>
      </div>
    </div>
  )
}
