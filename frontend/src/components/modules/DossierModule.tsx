import React, { useState } from 'react'
import { IntelDossier } from '../../data/intel'
import { AssetSlot } from '../AssetSlot'

interface DossierModuleProps {
  dossiers: IntelDossier[]
}

export const DossierModule: React.FC<DossierModuleProps> = ({ dossiers }) => {
  const [activeId, setActiveId] = useState(dossiers[0]?.id ?? 'doom')
  const active = dossiers.find((d) => d.id === activeId) || dossiers[0]

  return (
    <div className="space-y-3 leading-snug">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-[#17234a]">
        <div className="flex gap-3">
          {dossiers.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setActiveId(d.id)}
              className={`cursor-pointer ${
                d.id === activeId ? 'text-[#ffe3b0] underline' : 'text-[#7fc4ee] hover:text-white'
              }`}
            >
              [{d.id === 'doom' ? 'DOOM' : d.id === 'stark' ? 'IRON_MAN' : 'LATVERIA'}]
            </button>
          ))}
        </div>
        <span className="text-[#f08a1c]">{active.code}</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-[160px_1fr] gap-3 items-start">
        <div className={active.id === 'latveria' ? 'aspect-video sm:aspect-square border border-[#3f8fc4]' : 'aspect-[4/5] max-h-48 border border-[#3f8fc4]'}>
          <AssetSlot asset={active.asset} />
        </div>

        <div className="space-y-1">
          <p className="text-[#d33a3a]">CLASSIFICATION: {active.classification}</p>
          <p className="text-[#ffe3b0]">SUBJECT: {active.title.toUpperCase()}</p>
          <p className="text-slate-300">{active.summary}</p>
        </div>
      </div>

      <p className="text-[#7fc4ee]">----------------------------------------</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1">
        {active.metrics.map((m) => (
          <p key={m.label}>
            <span className="text-[#7fc4ee]">{m.label}:</span>{' '}
            <span className="text-[#ffe3b0]">{m.value}</span>
          </p>
        ))}
      </div>

      <p className="text-[#7fc4ee]">----------------------------------------</p>

      <div className="space-y-1 text-slate-300">
        {active.findings.map((f, i) => (
          <p key={i}>
            <span className="text-[#f08a1c] mr-2">0{i + 1}</span>
            {f}
          </p>
        ))}
      </div>
    </div>
  )
}
