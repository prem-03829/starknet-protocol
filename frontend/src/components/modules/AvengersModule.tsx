import React from 'react'
import { AvengerUnit } from '../../data/intel'

interface AvengersModuleProps {
  roster: AvengerUnit[]
  onToggleDeploy: (id: string) => void
  onFocusHero: (unit: AvengerUnit) => void
}

export const AvengersModule: React.FC<AvengersModuleProps> = ({
  roster,
  onToggleDeploy,
  onFocusHero,
}) => {
  const deployedCount = roster.filter(
    (u) => u.status === 'DEPLOYED' || u.status === 'INTERCEPTING',
  ).length

  return (
    <div className="space-y-3 leading-snug">
      <p className="text-[#7fc4ee] pb-1.5 border-b border-[#17234a]">
        ACTIVE UNITS: 0{deployedCount} / 0{roster.length}
      </p>

      <div className="space-y-2.5">
        {roster.map((unit, idx) => {
          const isActive = unit.status === 'DEPLOYED' || unit.status === 'INTERCEPTING'
          return (
            <div key={unit.id} className="border-b border-[#17234a] pb-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span>
                  0{idx + 1} &nbsp;
                  <span className="text-[#ffe3b0]">{unit.codename.toUpperCase()}</span>{' '}
                  <span className="text-[#7fc4ee]">[{unit.callsign}]</span>
                </span>
                <div className="flex items-center gap-3 text-base">
                  <button
                    type="button"
                    onClick={() => onFocusHero(unit)}
                    className="text-[#7fc4ee] hover:text-white underline cursor-pointer"
                  >
                    [LOCATE]
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleDeploy(unit.id)}
                    className={`underline cursor-pointer ${
                      isActive ? 'text-[#f08a1c]' : 'text-[#4caf6a]'
                    }`}
                  >
                    [{isActive ? 'RECALL' : 'DEPLOY'}]
                  </button>
                </div>
              </div>
              <p className="pl-6">
                STATUS:{' '}
                <span className={isActive ? 'text-[#4caf6a]' : 'text-slate-400'}>
                  {unit.status}
                </span>{' '}
                &nbsp;|&nbsp; SECTOR: {unit.sector.toUpperCase()}
              </p>
              <p className="pl-6 text-slate-400">ROLE: {unit.role.toUpperCase()}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
