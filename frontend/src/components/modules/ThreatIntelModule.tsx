import React, { useState } from 'react'
import { FileLock2, Users } from 'lucide-react'
import { AvengerUnit, IntelDossier } from '../../data/intel'
import { DossierModule } from './DossierModule'
import { AvengersModule } from './AvengersModule'

interface ThreatIntelModuleProps {
  dossiers: IntelDossier[]
  roster: AvengerUnit[]
  onToggleDeploy: (id: string) => void
  onFocusHero: (unit: AvengerUnit) => void
}

export const ThreatIntelModule: React.FC<ThreatIntelModuleProps> = ({
  dossiers,
  roster,
  onToggleDeploy,
  onFocusHero,
}) => {
  const [subTab, setSubTab] = useState<'dossiers' | 'avengers'>('dossiers')

  return (
    <div className="flex flex-col h-full">
      <div className="grid grid-cols-2 gap-1.5 mb-3">
        <button
          onClick={() => setSubTab('dossiers')}
          className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg font-mono-tech text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
            subTab === 'dossiers'
              ? 'bg-[var(--accent)] text-slate-950 font-semibold'
              : 'bg-white/[0.06] text-slate-300 hover:bg-white/[0.12]'
          }`}
        >
          <FileLock2 className="w-3.5 h-3.5" />
          Threat Dossiers
        </button>
        <button
          onClick={() => setSubTab('avengers')}
          className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg font-mono-tech text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
            subTab === 'avengers'
              ? 'bg-[var(--accent)] text-slate-950 font-semibold'
              : 'bg-white/[0.06] text-slate-300 hover:bg-white/[0.12]'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          Avengers ({roster.length})
        </button>
      </div>

      <div className="flex-1 min-h-0">
        {subTab === 'dossiers' ? (
          <DossierModule dossiers={dossiers} />
        ) : (
          <AvengersModule
            roster={roster}
            onToggleDeploy={onToggleDeploy}
            onFocusHero={onFocusHero}
          />
        )}
      </div>
    </div>
  )
}
