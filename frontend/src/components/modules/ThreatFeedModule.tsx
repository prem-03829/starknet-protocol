import React, { useState } from 'react'
import { Crosshair, Radio, ShieldAlert, Zap } from 'lucide-react'
import { Severity, ThreatNode } from '../../data/intel'

interface ThreatFeedModuleProps {
  nodes: ThreatNode[]
  selectedNodeId: string | null
  onSelectNode: (node: ThreatNode) => void
  doomIntensity: number
}

const FILTERS: ('ALL' | Severity)[] = ['ALL', 'CRITICAL', 'HIGH', 'ELEVATED', 'NOMINAL']

export const ThreatFeedModule: React.FC<ThreatFeedModuleProps> = ({
  nodes,
  selectedNodeId,
  onSelectNode,
  doomIntensity,
}) => {
  const [filter, setFilter] = useState<'ALL' | Severity>('ALL')
  const filtered = filter === 'ALL' ? nodes : nodes.filter((n) => n.severity === filter)

  const getBadgeStyle = (sev: Severity) => {
    if (doomIntensity > 0.65 || sev === 'CRITICAL') {
      return 'border-rose-500/60 bg-rose-500/15 text-rose-300'
    }
    if (sev === 'HIGH') return 'border-amber-400/55 bg-amber-500/15 text-amber-200'
    if (sev === 'ELEVATED') return 'border-cyan-400/45 bg-cyan-500/10 text-cyan-200'
    return 'border-emerald-400/45 bg-emerald-500/10 text-emerald-200'
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Radio className="w-4 h-4 text-[var(--accent)] animate-pulse" />
          <h3 className="font-display text-xs tracking-[0.2em] uppercase">Global Threat Feed</h3>
        </div>
        <span className="font-mono-tech text-[10px] text-slate-400">
          {filtered.length} SECTORS
        </span>
      </div>

      {/* Filter pills */}
      <div className="flex flex-wrap gap-1.5 mb-3">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-2 py-0.5 font-mono-tech text-[9.5px] tracking-wider uppercase border transition-colors cursor-pointer ${
              filter === f
                ? 'border-[var(--accent)] bg-[rgba(var(--accent-rgb),0.18)] text-white'
                : 'border-white/10 text-slate-400 hover:border-white/25 hover:text-slate-200'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Threat cards */}
      <div className="flex-1 overflow-y-auto hud-scroll pr-1 space-y-2.5">
        {filtered.map((node) => {
          const isSelected = node.id === selectedNodeId
          const dynamicIndex = Math.min(99, Math.round(node.threatIndex + doomIntensity * (100 - node.threatIndex) * 0.85))
          return (
            <button
              key={node.id}
              onClick={() => onSelectNode(node)}
              className={`w-full text-left p-3 border transition-all cursor-pointer ${
                isSelected
                  ? 'border-[var(--accent)] bg-[rgba(var(--accent-rgb),0.12)] shadow-[0_0_16px_rgba(var(--accent-rgb),0.18)]'
                  : 'border-white/10 bg-white/[0.025] hover:border-[rgba(var(--accent-rgb),0.45)] hover:bg-white/[0.045]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-sm text-slate-100 leading-tight">
                      {node.name}
                    </span>
                    {node.isOrigin && (
                      <ShieldAlert className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    )}
                  </div>
                  <p className="font-mono-tech text-[10px] text-slate-400 mt-0.5">{node.region}</p>
                </div>
                <span
                  className={`px-1.5 py-0.5 font-mono-tech text-[9px] tracking-wider border shrink-0 ${getBadgeStyle(node.severity)}`}
                >
                  {doomIntensity > 0.72 ? 'BREACH' : node.severity}
                </span>
              </div>

              <div className="mt-2.5 flex items-center justify-between text-[10px] font-mono-tech text-slate-300/90">
                <span className="inline-flex items-center gap-1 truncate max-w-[68%]">
                  <Zap className="w-3 h-3 text-[var(--accent)] shrink-0" />
                  <span className="truncate">{node.energySignature}</span>
                </span>
                <span className="inline-flex items-center gap-1 text-[var(--accent)] shrink-0">
                  <Crosshair className="w-3 h-3" />
                  {dynamicIndex}%
                </span>
              </div>

              {/* Mini threat meter */}
              <div className="mt-1.5 h-1 w-full bg-white/10 overflow-hidden">
                <div
                  className="h-full transition-all duration-500"
                  style={{
                    width: `${dynamicIndex}%`,
                    background:
                      dynamicIndex >= 85 || doomIntensity > 0.55
                        ? 'linear-gradient(90deg, #00ff88, #ff2a4b)'
                        : dynamicIndex >= 65
                          ? 'linear-gradient(90deg, #f5a623, #ff5e3a)'
                          : 'linear-gradient(90deg, #0284c7, #00e5ff)',
                  }}
                />
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
