import React from 'react'
import { Cpu, Radio, ShieldCheck, Zap } from 'lucide-react'
import { ArcReactor, StarkLogo } from '../BrandLogos'
import { DOOM_PHASES } from '../../data/intel'
import { BRAND_ASSETS } from '../../data/assets'

interface StarkNetworkModuleProps {
  phaseIndex: number
  onOpenBoot: () => void
  onOpenSim: () => void
}

export const StarkNetworkModule: React.FC<StarkNetworkModuleProps> = ({
  phaseIndex,
  onOpenBoot,
  onOpenSim,
}) => {
  const phase = DOOM_PHASES[phaseIndex]
  const isDoom = phaseIndex >= 2

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-3">
        <StarkLogo compact className={isDoom ? 'text-emerald-400' : 'text-cyan-400'} />
        <span className="font-mono-tech text-[9.5px] tracking-widest uppercase text-slate-400">
          A.E.G.I.S. INFRASTRUCTURE
        </span>
      </div>

      <div className="flex-1 overflow-y-auto hud-scroll pr-1 space-y-3">
        {/* Arc Reactor Core Card */}
        <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-center gap-3.5">
          <ArcReactor size={64} doom={isDoom} className="shrink-0" />
          <div>
            <p className="font-mono-tech text-[9.5px] tracking-widest uppercase text-[var(--accent)]">
              Stark Defense Grid
            </p>
            <h4 className="font-display text-sm font-bold text-white mt-0.5">
              {phase.label}
            </h4>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Grid Integrity: <strong className="text-white">{phase.gridIntegrity}%</strong> &bull;
              Rift Load: <strong className="text-emerald-300">{phase.riftEnergy}%</strong>
            </p>
          </div>
        </div>

        {/* Network Specs */}
        <div className="grid grid-cols-2 gap-2">
          <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/10">
            <div className="flex items-center gap-1.5 text-[var(--accent)] font-mono-tech text-[9.5px]">
              <Cpu className="w-3.5 h-3.5" />
              AI CORE
            </div>
            <p className="text-xs font-semibold text-white mt-1">F.R.I.D.A.Y. v9.4</p>
            <p className="text-[10px] text-slate-400">Quantum Firewall</p>
          </div>

          <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/10">
            <div className="flex items-center gap-1.5 text-amber-300 font-mono-tech text-[9.5px]">
              <img
                src={BRAND_ASSETS.responseNetworkEmblem.src}
                alt={BRAND_ASSETS.responseNetworkEmblem.label}
                className="w-5 h-5 object-contain"
              />
              ALLIANCE
            </div>
            <p className="text-xs font-semibold text-white mt-1">Avengers Alpha</p>
            <p className="text-[10px] text-slate-400">7 Active Callsigns</p>
          </div>

          <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/10">
            <div className="flex items-center gap-1.5 text-sky-300 font-mono-tech text-[9.5px]">
              <ShieldCheck className="w-3.5 h-3.5" />
              SHELTER LINK
            </div>
            <p className="text-xs font-semibold text-white mt-1">4 London Vaults</p>
            <p className="text-[10px] text-slate-400">9,900 Total Capacity</p>
          </div>

          <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/10">
            <div className="flex items-center gap-1.5 text-emerald-300 font-mono-tech text-[9.5px]">
              <Radio className="w-3.5 h-3.5" />
              MAP ENGINE
            </div>
            <p className="text-xs font-semibold text-white mt-1">OpenStreetMap</p>
            <p className="text-[10px] text-slate-400">Zero-Key Telemetry</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-1">
          <button
            onClick={onOpenSim}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[var(--accent)] text-slate-950 font-display text-[10.5px] font-bold uppercase tracking-wider cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5" />
            DOOM Simulation
          </button>
          <button
            onClick={onOpenBoot}
            className="px-3 py-2 rounded-lg border border-white/15 text-slate-200 hover:border-white/35 font-mono-tech text-[10px] uppercase cursor-pointer"
          >
            Replay Boot
          </button>
        </div>
      </div>
    </div>
  )
}
