import React from 'react'
import { ShieldAlert, ShieldCheck, HelpCircle, X } from 'lucide-react'
import { AvengersLogo, StarkLogo } from './BrandLogos'

interface WelcomeModalProps {
  onClose: () => void
}

export const WelcomeModal: React.FC<WelcomeModalProps> = ({ onClose }) => {
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-title"
    >
      <div className="relative w-full max-w-lg rounded-xl bg-[#0d1422] border border-white/15 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10 bg-white/[0.02]">
          <div className="flex items-center gap-3">
            <StarkLogo compact className="text-cyan-400" />
            <div>
              <p className="font-mono-tech text-[10px] tracking-[0.2em] uppercase text-cyan-300">
                Stark Command Briefing
              </p>
              <h2
                id="welcome-title"
                className="font-display text-sm sm:text-base font-bold tracking-wider text-white"
              >
                Welcome to A.E.G.I.S. Network
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close welcome briefing"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          <div className="flex items-start gap-3 p-3 rounded-lg bg-cyan-500/[0.07] border border-cyan-400/20">
            <AvengersLogo className="w-6 h-6 text-amber-300 shrink-0 mt-0.5" />
            <p className="text-xs sm:text-[13px] text-slate-200 leading-relaxed">
              <strong>F.R.I.D.A.Y.:</strong> Real-time planetary tracking is active. Monitor
              Latverian anomalies, locate Avengers-secured shelters, plan evacuation corridors, and
              log simulated SOS beacons directly on the map.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="p-3 rounded-lg bg-white/[0.03] border border-white/10">
              <div className="flex items-center gap-2 text-rose-400 font-mono-tech text-[10px] font-semibold uppercase tracking-wider">
                <ShieldAlert className="w-3.5 h-3.5" />
                Verified
              </div>
              <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                Confirmed threat zones &amp; active incursion beacons.
              </p>
            </div>

            <div className="p-3 rounded-lg bg-white/[0.03] border border-white/10">
              <div className="flex items-center gap-2 text-slate-300 font-mono-tech text-[10px] font-semibold uppercase tracking-wider">
                <HelpCircle className="w-3.5 h-3.5" />
                Unverified
              </div>
              <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                Dashed pins marking civilian leads awaiting confirmation.
              </p>
            </div>

            <div className="p-3 rounded-lg bg-white/[0.03] border border-white/10">
              <div className="flex items-center gap-2 text-sky-300 font-mono-tech text-[10px] font-semibold uppercase tracking-wider">
                <ShieldCheck className="w-3.5 h-3.5" />
                Emergency Ops
              </div>
              <p className="text-[11px] text-slate-400 mt-1 leading-snug">
                Shelters, safe zones, road hazards &amp; evac corridors.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="font-mono-tech text-[10px] text-amber-300/90 uppercase tracking-wider">
              Simulated Emergency Data
            </span>
            <button
              onClick={onClose}
              className="px-5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-display text-xs font-bold tracking-wider uppercase transition-colors cursor-pointer"
            >
              Enter Network
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
