import React, { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ArcReactor, AvengersLogo, DoomCrest, StarkLogo } from './BrandLogos'
import { BRAND_ASSETS } from '../data/assets'
import { ShieldAlert, SkipForward } from 'lucide-react'

interface BootSequenceProps {
  onComplete: () => void
}

const BOOT_LOGS = [
  { id: 1, tag: 'SYS', text: 'Initializing Stark Industries A.E.G.I.S. core v9.4...' },
  { id: 2, tag: 'AI', text: 'F.R.I.D.A.Y. neural telemetry link established [99.98%]' },
  { id: 3, tag: 'AUTH', text: 'Avengers Initiative emergency protocol verified' },
  { id: 4, tag: 'SAT', text: 'Synchronizing 14 orbital arc-defense satellites...' },
  { id: 5, tag: 'WARN', text: 'ANOMALY DETECTED: 94.8 TW arcane surge in Latveria', warn: true },
  { id: 6, tag: 'LOCK', text: 'Project DOOM containment map ready. Handing over command.' },
]

export const BootSequence: React.FC<BootSequenceProps> = ({ onComplete }) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const timelineRef = useRef<gsap.core.Timeline | null>(null)
  const [progress, setProgress] = useState(0)
  const [visibleLogs, setVisibleLogs] = useState<number>(0)
  const [breachFlash, setBreachFlash] = useState(false)

  useEffect(() => {
    const ctx = gsap.context(() => {
      const counter = { val: 0 }
      const tl = gsap.timeline({
        onComplete: () => {
          onComplete()
        },
      })
      timelineRef.current = tl

      tl.from('.boot-brand', {
        opacity: 0,
        y: 18,
        duration: 0.55,
        stagger: 0.14,
        ease: 'power3.out',
      })
        .from(
          '.boot-reactor',
          {
            scale: 0.55,
            opacity: 0,
            duration: 0.7,
            ease: 'back.out(1.4)',
          },
          '-=0.35',
        )
        .to(
          counter,
          {
            val: 100,
            duration: 3.1,
            ease: 'power2.inOut',
            onUpdate: () => {
              const v = Math.round(counter.val)
              setProgress(v)
              setVisibleLogs(Math.min(BOOT_LOGS.length, Math.floor((v / 100) * (BOOT_LOGS.length + 0.5))))
              if (v >= 72 && v <= 86) {
                setBreachFlash(true)
              } else {
                setBreachFlash(false)
              }
            },
          },
          '-=0.15',
        )
        .to('.boot-breach-banner', {
          opacity: 1,
          scale: 1,
          duration: 0.25,
          ease: 'power2.out',
        }, '-=0.95')
        .to('.boot-breach-banner', {
          opacity: 0,
          duration: 0.25,
        }, '-=0.45')
        .to(containerRef.current, {
          opacity: 0,
          scale: 1.04,
          duration: 0.55,
          ease: 'power2.inOut',
        })
    }, containerRef)

    return () => {
      ctx.revert()
    }
  }, [onComplete])

  const handleSkip = () => {
    timelineRef.current?.kill()
    if (containerRef.current) {
      gsap.to(containerRef.current, {
        opacity: 0,
        duration: 0.25,
        onComplete,
      })
    } else {
      onComplete()
    }
  }

  return (
    <div
      ref={containerRef}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden transition-colors duration-300 ${
        breachFlash ? 'bg-[#04110b]' : 'bg-[#04070e]'
      }`}
    >
      {/* Background radial grid & scanlines */}
      <div
        className="absolute inset-0 opacity-25 pointer-events-none"
        style={{
          backgroundImage: breachFlash
            ? 'radial-gradient(circle at 50% 50%, rgba(0,255,136,0.22), transparent 55%)'
            : 'radial-gradient(circle at 50% 50%, rgba(0,229,255,0.2), transparent 58%)',
        }}
      />
      <div className="absolute inset-0 scanlines opacity-60" />
      <div className="absolute inset-0 vignette" />

      {/* Top co-branding bar */}
      <div className="boot-brand relative z-10 flex items-center gap-6 mb-8 px-6 py-2.5 hud-panel rounded-sm hud-corners">
        <StarkLogo className={breachFlash ? 'text-emerald-400' : 'text-cyan-300'} />
        <span className="h-6 w-px bg-white/15" />
        <div className="flex items-center gap-2 text-amber-300/95">
          <AvengersLogo className="w-6 h-6" />
          <div className="flex flex-col leading-none">
            <span className="font-display text-[11px] font-bold tracking-[0.22em]">AVENGERS</span>
            <span className="font-mono-tech text-[8px] tracking-[0.26em] text-slate-400 mt-0.5">
              INITIATIVE
            </span>
          </div>
        </div>
      </div>

      {/* Central Arc Reactor ignition */}
      <div className="boot-reactor relative z-10 flex flex-col items-center mb-7">
        <ArcReactor size={138} doom={breachFlash} />
        <img
          src={BRAND_ASSETS.aegisWordmark.src}
          alt={BRAND_ASSETS.aegisWordmark.label}
          className="mt-5 w-56 sm:w-[19rem] h-auto object-contain"
          style={{
            filter: breachFlash ? 'hue-rotate(70deg) saturate(1.3)' : undefined,
          }}
        />
        <p className="font-mono-tech text-[10px] sm:text-xs tracking-[0.34em] text-slate-400 uppercase mt-2 text-center px-4">
          Stark Global Defense &bull; F.R.I.D.A.Y. Tactical OS
        </p>
      </div>

      {/* Progress readout */}
      <div className="boot-brand relative z-10 w-full max-w-md px-6">
        <div className="flex items-center justify-between font-mono-tech text-[11px] mb-2">
          <span className={breachFlash ? 'text-emerald-400' : 'text-cyan-300'}>
            {breachFlash ? 'INTRUSION SIGNATURE DETECTED' : 'SYSTEM CALIBRATION'}
          </span>
          <span className="text-slate-200 tabular-nums">{progress}%</span>
        </div>
        <div className="h-1.5 w-full bg-white/10 overflow-hidden rounded-[1px]">
          <div
            className="h-full transition-all duration-100"
            style={{
              width: `${progress}%`,
              background: breachFlash
                ? 'linear-gradient(90deg, #059669, #00ff88)'
                : 'linear-gradient(90deg, #0284c7, #00e5ff, #f5a623)',
              boxShadow: breachFlash
                ? '0 0 14px rgba(0,255,136,0.85)'
                : '0 0 14px rgba(0,229,255,0.75)',
            }}
          />
        </div>

        {/* Boot logs */}
        <div className="mt-5 h-32 flex flex-col justify-end gap-1.5 font-mono-tech text-[11px]">
          {BOOT_LOGS.slice(0, visibleLogs).map((log) => (
            <div key={log.id} className="flex items-center gap-2.5">
              <span
                className={`px-1.5 py-0.5 text-[9px] font-semibold tracking-wider border ${
                  log.warn
                    ? 'border-emerald-400/60 text-emerald-300 bg-emerald-500/15'
                    : 'border-cyan-400/35 text-cyan-300 bg-cyan-500/10'
                }`}
              >
                {log.tag}
              </span>
              <span className={log.warn ? 'text-emerald-200' : 'text-slate-300/90'}>
                {log.text}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Brief Doom Threat Flash Banner */}
      <div className="boot-breach-banner opacity-0 scale-95 pointer-events-none fixed inset-x-0 top-1/2 -translate-y-1/2 z-20 flex justify-center px-4">
        <div className="flex items-center gap-3 px-6 py-3 border border-emerald-400/70 bg-[#03120a]/95 shadow-[0_0_40px_rgba(0,255,136,0.4)]">
          <DoomCrest className="w-7 h-7 text-emerald-400" />
          <div className="flex items-center gap-2 font-display text-sm sm:text-base tracking-[0.26em] text-emerald-300">
            <ShieldAlert className="w-4 h-4 text-rose-400" />
            OMEGA ALERT: DOOM SIGNATURE
          </div>
        </div>
      </div>

      {/* Skip control */}
      <button
        onClick={handleSkip}
        className="absolute bottom-7 right-7 z-20 inline-flex items-center gap-2 px-3.5 py-1.5 font-mono-tech text-[11px] tracking-[0.2em] uppercase text-slate-300 hover:text-cyan-200 border border-white/15 hover:border-cyan-400/50 bg-black/40 backdrop-blur-sm transition-colors cursor-pointer"
      >
        <span>Skip Intro</span>
        <SkipForward className="w-3.5 h-3.5" />
      </button>
    </div>
  )
}
