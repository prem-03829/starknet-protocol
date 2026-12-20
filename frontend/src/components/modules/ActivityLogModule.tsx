import React, { useMemo, useState } from 'react'
import {
  DOOM_PHASES,
  ShelterSite,
  ThreatNode,
} from '../../data/intel'
import { EmergencyBroadcast } from '../../data/communications'
import { SosRequest } from '../../data/rescue'
import { BroadcastFeedModule } from './BroadcastFeedModule'

interface ActivityLogModuleProps {
  threats: ThreatNode[]
  sosReports: SosRequest[]
  shelters: ShelterSite[]
  broadcasts: EmergencyBroadcast[]
  phaseIndex: number
  onMarkBroadcastRead: (id: string) => void
  onAcknowledgeBroadcast: (id: string) => void
  onFocusThreat: (node: ThreatNode) => void
  onFocusSos: (sos: SosRequest) => void
  onFocusShelter: (shelter: ShelterSite) => void
}

type ActivityFilter = 'ALL' | 'VERIFIED' | 'UNVERIFIED' | 'OPS'

interface ActivityItem {
  id: string
  category: 'VERIFIED' | 'UNVERIFIED' | 'OPS'
  badge: string
  title: string
  subtitle: string
  time: string
  onClick: () => void
}

export const ActivityLogModule: React.FC<ActivityLogModuleProps> = ({
  threats,
  sosReports,
  shelters,
  broadcasts,
  phaseIndex,
  onMarkBroadcastRead,
  onAcknowledgeBroadcast,
  onFocusThreat,
  onFocusSos,
  onFocusShelter,
}) => {
  const [filter, setFilter] = useState<ActivityFilter>('ALL')

  const items = useMemo<ActivityItem[]>(() => {
    const list: ActivityItem[] = []
    const phase = DOOM_PHASES[phaseIndex]
    if (phaseIndex > 0) {
      list.push({
        id: `phase-${phase.id}`,
        category: 'VERIFIED',
        badge: phase.code,
        title: phase.label,
        subtitle: phase.description,
        time: 'LIVE',
        onClick: () => onFocusThreat(threats[0]),
      })
    }

    sosReports
      .filter((s) => (s.activateAtPhase ?? 0) <= phaseIndex)
      .forEach((sos) => {
        list.push({
          id: sos.id,
          category: 'OPS',
          badge: `SOS:${sos.status}`,
          title: sos.caller,
          subtitle: `${sos.category} · ${sos.severity} — ${sos.description}`,
          time: new Date(sos.createdAt).toLocaleTimeString(),
          onClick: () => onFocusSos(sos),
        })
      })

    threats
      .filter((t) => (t.activateAtPhase ?? 0) <= phaseIndex)
      .forEach((node) => {
        list.push({
          id: node.id,
          category: node.verification,
          badge: node.verification === 'UNVERIFIED' ? 'UNVERIFIED' : node.severity,
          title: node.name,
          subtitle: `${node.region} — ${node.anomalyType}`,
          time: node.lastDetected,
          onClick: () => onFocusThreat(node),
        })
      })

    shelters.forEach((sh) => {
      list.push({
        id: `act-${sh.id}`,
        category: 'OPS',
        badge: `SHELTER:${sh.status}`,
        title: sh.name,
        subtitle: `${sh.occupancy}/${sh.totalCapacity} OCCUPIED · ${sh.availableCapacity} AVAILABLE`,
        time: `${sh.locality} · SIMULATED`,
        onClick: () => onFocusShelter(sh),
      })
    })

    return list
  }, [threats, sosReports, shelters, phaseIndex, onFocusThreat, onFocusSos, onFocusShelter])

  const filtered = filter === 'ALL' ? items : items.filter((i) => i.category === filter)

  return (
    <div className="space-y-3 leading-snug">
      <section className="border-b border-[#3f8fc4]/35 pb-3 space-y-2">
        <h2 className="font-pixel text-[9px] text-[#ffe3b0]">&gt; GLOBAL THREAT FEED / BROADCASTS</h2>
        <BroadcastFeedModule
          broadcasts={broadcasts}
          onMarkRead={onMarkBroadcastRead}
          onAcknowledge={onAcknowledgeBroadcast}
        />
      </section>

      <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b border-[#17234a]">
        <div className="flex flex-wrap gap-3">
          {(['ALL', 'VERIFIED', 'UNVERIFIED', 'OPS'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`cursor-pointer ${
                filter === tab ? 'text-[#ffe3b0] underline' : 'text-[#7fc4ee] hover:text-white'
              }`}
            >
              [{tab}]
            </button>
          ))}
        </div>
        <span className="text-[#7fc4ee]">ENTRIES: {filtered.length}</span>
      </div>

      <div className="space-y-2.5">
        {filtered.map((item, idx) => (
          <div key={item.id} className="border-b border-[#17234a] pb-2">
            <div className="flex items-center justify-between gap-2">
              <span>
                {String(idx + 1).padStart(2, '0')} &nbsp;
                <span className={item.category === 'VERIFIED' ? 'text-[#d33a3a]' : 'text-[#f08a1c]'}>
                  [{item.badge}]
                </span>{' '}
                <span className="text-[#ffe3b0]">{item.title.toUpperCase()}</span>
              </span>
              <button
                type="button"
                onClick={item.onClick}
                className="text-[#7fc4ee] hover:text-white underline cursor-pointer shrink-0 text-base"
              >
                [LOCATE]
              </button>
            </div>
            <p className="pl-6 text-slate-300 text-base">{item.subtitle} ({item.time})</p>
          </div>
        ))}
      </div>
    </div>
  )
}
