import React, { useEffect, useMemo, useState } from 'react'
import {
  BroadcastCategory,
  BroadcastSeverity,
  EmergencyBroadcast,
  isBroadcastExpired,
} from '../../data/communications'

interface BroadcastFeedModuleProps {
  broadcasts: EmergencyBroadcast[]
  onMarkRead: (id: string) => void
  onAcknowledge: (id: string) => void
}

const SEVERITIES: ('ALL' | BroadcastSeverity)[] = [
  'ALL',
  'CRITICAL',
  'WARNING',
  'INFO',
]
const CATEGORIES: ('ALL' | BroadcastCategory)[] = [
  'ALL',
  'THREAT',
  'EVACUATION',
  'SHELTER',
  'ROAD',
  'RESCUE',
  'GENERAL',
]

const severityClass: Record<BroadcastSeverity, string> = {
  INFO: 'text-[#7fc4ee]',
  WARNING: 'text-[#f08a1c]',
  CRITICAL: 'text-[#ff6b6b]',
}

const formatTime = (value: string) =>
  new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

export const BroadcastFeedModule: React.FC<BroadcastFeedModuleProps> = ({
  broadcasts,
  onMarkRead,
  onAcknowledge,
}) => {
  const [severity, setSeverity] = useState<'ALL' | BroadcastSeverity>('ALL')
  const [category, setCategory] = useState<'ALL' | BroadcastCategory>('ALL')
  const [region, setRegion] = useState('ALL')
  const [readState, setReadState] = useState<'ALL' | 'UNREAD' | 'READ' | 'ACKNOWLEDGED'>('ALL')
  const [expiry, setExpiry] = useState<'ALL' | 'ACTIVE' | 'EXPIRED'>('ALL')
  const [clock, setClock] = useState(Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setClock(Date.now()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  const regions = useMemo(
    () => [...new Set(broadcasts.map((broadcast) => broadcast.scope.region).filter(Boolean))] as string[],
    [broadcasts],
  )

  const filtered = useMemo(
    () =>
      [...broadcasts]
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
        .filter((broadcast) => severity === 'ALL' || broadcast.severity === severity)
        .filter((broadcast) => category === 'ALL' || broadcast.category === category)
        .filter((broadcast) => region === 'ALL' || broadcast.scope.region === region)
        .filter((broadcast) => {
          if (readState === 'UNREAD') return !broadcast.readAt && !broadcast.acknowledgedAt
          if (readState === 'READ') return Boolean(broadcast.readAt || broadcast.acknowledgedAt)
          if (readState === 'ACKNOWLEDGED') return Boolean(broadcast.acknowledgedAt)
          return true
        })
        .filter((broadcast) => {
          const expired = isBroadcastExpired(broadcast, clock)
          return expiry === 'ALL' || (expiry === 'EXPIRED' ? expired : !expired)
        }),
    [broadcasts, category, clock, expiry, readState, region, severity],
  )

  const selectClass =
    'min-h-8 max-w-full bg-[#070c22] border border-[#17234a] px-1.5 text-sm text-[#ffe3b0] focus:border-[#3f8fc4] outline-none'

  return (
    <section aria-label="Emergency broadcast feed" className="space-y-2.5">
      <div className="flex flex-wrap gap-2 items-center text-sm">
        <label className="flex items-center gap-1">
          SEVERITY
          <select
            aria-label="Filter broadcasts by severity"
            className={selectClass}
            value={severity}
            onChange={(event) => setSeverity(event.target.value as 'ALL' | BroadcastSeverity)}
          >
            {SEVERITIES.map((option) => <option key={option}>{option}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-1">
          REGION
          <select
            aria-label="Filter broadcasts by region"
            className={selectClass}
            value={region}
            onChange={(event) => setRegion(event.target.value)}
          >
            <option value="ALL">ALL</option>
            {regions.map((entry) => <option key={entry} value={entry}>{entry}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-1">
          CATEGORY
          <select
            aria-label="Filter broadcasts by category"
            className={selectClass}
            value={category}
            onChange={(event) => setCategory(event.target.value as 'ALL' | BroadcastCategory)}
          >
            {CATEGORIES.map((option) => <option key={option}>{option}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-1">
          STATE
          <select
            aria-label="Filter broadcasts by read state"
            className={selectClass}
            value={readState}
            onChange={(event) =>
              setReadState(event.target.value as 'ALL' | 'UNREAD' | 'READ' | 'ACKNOWLEDGED')
            }
          >
            <option value="ALL">ALL</option>
            <option value="UNREAD">UNREAD</option>
            <option value="READ">READ</option>
            <option value="ACKNOWLEDGED">ACKNOWLEDGED</option>
          </select>
        </label>
        <label className="flex items-center gap-1">
          HISTORY
          <select
            aria-label="Filter broadcasts by expiry"
            className={selectClass}
            value={expiry}
            onChange={(event) => setExpiry(event.target.value as 'ALL' | 'ACTIVE' | 'EXPIRED')}
          >
            <option value="ALL">ALL</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="EXPIRED">EXPIRED</option>
          </select>
        </label>
        <span className="text-[#7fc4ee]">ROWS: {filtered.length}</span>
      </div>

      <div className="divide-y divide-[#17234a]">
        {filtered.map((broadcast) => {
          const expired = isBroadcastExpired(broadcast, clock)
          const regionLabel =
            broadcast.scope.level === 'GLOBAL'
              ? 'GLOBAL'
              : [broadcast.scope.region, broadcast.scope.locality].filter(Boolean).join(' / ')

          return (
            <article
              key={broadcast.id}
              className={`py-2 ${broadcast.severity === 'CRITICAL' ? 'border-l-2 border-[#d33a3a] pl-2' : ''}`}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <span className={`font-pixel text-[8px] ${severityClass[broadcast.severity]}`}>
                  [{broadcast.severity}]
                </span>
                <span className="text-[#7fc4ee] text-sm">
                  {broadcast.category} · {broadcast.source} · {formatTime(broadcast.createdAt)}
                </span>
              </div>
              <p className="text-[#ffe3b0] break-words">{broadcast.title}</p>
              <p className="text-slate-300 text-base break-words">{broadcast.message}</p>
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#7fc4ee]">
                <span>
                  SCOPE: {regionLabel || broadcast.scope.level}
                  {expired ? ' · EXPIRED' : ''}
                  {broadcast.acknowledgedAt ? ' · ACKNOWLEDGED' : ''}
                  {!broadcast.readAt && !broadcast.acknowledgedAt ? ' · UNREAD' : ''}
                  {broadcast.expiresAt ? ` · EXP ${formatTime(broadcast.expiresAt)}` : ''}
                  {' · SIMULATED'}
                </span>
                <span className="flex gap-3">
                  {!broadcast.readAt && !broadcast.acknowledgedAt && (
                    <button
                      type="button"
                      onClick={() => onMarkRead(broadcast.id)}
                      className="underline hover:text-white cursor-pointer"
                    >
                      [MARK READ]
                    </button>
                  )}
                  {!broadcast.acknowledgedAt && (
                    <button
                      type="button"
                      onClick={() => onAcknowledge(broadcast.id)}
                      className="underline hover:text-white cursor-pointer"
                    >
                      [ACK]
                    </button>
                  )}
                </span>
              </div>
            </article>
          )
        })}
        {filtered.length === 0 && (
          <p className="py-3 text-[#7fc4ee]">NO BROADCASTS MATCH THE CURRENT FILTERS.</p>
        )}
      </div>
    </section>
  )
}
