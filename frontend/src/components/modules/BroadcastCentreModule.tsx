import React, { FormEvent, useMemo, useRef, useState } from 'react'
import {
  BroadcastCategory,
  BroadcastScopeLevel,
  BroadcastSeverity,
  EmergencyBroadcast,
  ManualBroadcastInput,
  NewSurvivorMessage,
  SurvivorMessage,
  SurvivorMessageCategory,
} from '../../data/communications'
import { POPULATION_LOCALITY_DEMO_DATA } from '../../data/population'
import { BroadcastFeedModule } from './BroadcastFeedModule'

interface BroadcastCentreModuleProps {
  broadcasts: EmergencyBroadcast[]
  survivorMessages: SurvivorMessage[]
  operatorAuthorized: boolean
  onSetOperatorAuthorized: (authorized: boolean) => void
  onCreateBroadcast: (input: ManualBroadcastInput) => string | null
  onSubmitSurvivorMessage: (
    input: NewSurvivorMessage,
    alsoBroadcast: boolean,
  ) => string | null
  onReportSurvivorMessage: (id: string) => void
  onMarkBroadcastRead: (id: string) => void
  onAcknowledgeBroadcast: (id: string) => void
  onRunDemo: () => void
  onResetDemo: () => void
}

const BROADCAST_CATEGORIES: BroadcastCategory[] = [
  'THREAT',
  'EVACUATION',
  'SHELTER',
  'ROAD',
  'RESCUE',
  'GENERAL',
]
const SURVIVOR_CATEGORIES: SurvivorMessageCategory[] = [
  'MEDICAL',
  'FOOD',
  'WATER',
  'EVACUATION',
  'INFORMATION',
  'OTHER',
]
const BROADCAST_SEVERITIES: BroadcastSeverity[] = ['INFO', 'WARNING', 'CRITICAL']
const MESSAGE_LIMIT = 240

const fieldClass =
  'min-h-8 min-w-0 bg-[#070c22] border border-[#17234a] px-2 py-1 text-base text-white outline-none focus:border-[#3f8fc4]'

export const BroadcastCentreModule: React.FC<BroadcastCentreModuleProps> = (props) => {
  const [operatorTitle, setOperatorTitle] = useState('')
  const [operatorMessage, setOperatorMessage] = useState('')
  const [operatorSeverity, setOperatorSeverity] = useState<BroadcastSeverity>('WARNING')
  const [operatorCategory, setOperatorCategory] = useState<BroadcastCategory>('GENERAL')
  const [scopeLevel, setScopeLevel] = useState<BroadcastScopeLevel>('REGIONAL')
  const [scopeRegion, setScopeRegion] = useState('PANVEL')
  const [scopeLocalityId, setScopeLocalityId] = useState('new-panvel')
  const [expiryMinutes, setExpiryMinutes] = useState('30')
  const [operatorError, setOperatorError] = useState<string | null>(null)
  const [selectedLocalityId, setSelectedLocalityId] = useState('new-panvel')
  const [survivorCategory, setSurvivorCategory] = useState<SurvivorMessageCategory>('MEDICAL')
  const [survivorText, setSurvivorText] = useState('')
  const [alsoBroadcast, setAlsoBroadcast] = useState(false)
  const [survivorError, setSurvivorError] = useState<string | null>(null)
  const [survivorNotice, setSurvivorNotice] = useState<string | null>(null)
  const submitLockRef = useRef(false)

  const selectedLocality = POPULATION_LOCALITY_DEMO_DATA.find(
    (locality) => locality.id === selectedLocalityId,
  ) ?? POPULATION_LOCALITY_DEMO_DATA[0]
  const localityForScope = POPULATION_LOCALITY_DEMO_DATA.find(
    (locality) => locality.id === scopeLocalityId,
  ) ?? POPULATION_LOCALITY_DEMO_DATA[0]

  const regionalOptions = useMemo(
    () => [...new Set(POPULATION_LOCALITY_DEMO_DATA.map((locality) => locality.region))],
    [],
  )

  const handleCreateBroadcast = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitLockRef.current) return
    submitLockRef.current = true
    try {
      if (!props.operatorAuthorized) {
        setOperatorError('DEMO OPERATOR AUTHORIZATION REQUIRED.')
        return
      }
      if (!operatorTitle.trim() || !operatorMessage.trim()) {
        setOperatorError('TITLE AND MESSAGE ARE REQUIRED.')
        return
      }

      const scope =
        scopeLevel === 'GLOBAL'
          ? { level: 'GLOBAL' as const, region: null }
          : scopeLevel === 'LOCALITY'
            ? {
                level: 'LOCALITY' as const,
                region: localityForScope.region,
                locality: localityForScope.locality,
              }
            : { level: 'REGIONAL' as const, region: scopeRegion }

      const error = props.onCreateBroadcast({
        title: operatorTitle,
        message: operatorMessage,
        severity: operatorSeverity,
        category: operatorCategory,
        scope,
        expiresInMinutes: expiryMinutes === 'NEVER' ? null : Number(expiryMinutes),
      })
      if (error) {
        setOperatorError(error)
        return
      }

      setOperatorTitle('')
      setOperatorMessage('')
      setOperatorError(null)
    } finally {
      submitLockRef.current = false
    }
  }

  const handleSubmitSurvivorMessage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitLockRef.current) return
    submitLockRef.current = true
    try {
      if (!survivorText.trim()) {
        setSurvivorError('MESSAGE TEXT IS REQUIRED.')
        return
      }

      const error = props.onSubmitSurvivorMessage(
        {
          localityId: selectedLocality.id,
          locality: selectedLocality.locality,
          category: survivorCategory,
          message: survivorText,
        },
        alsoBroadcast,
      )
      if (error) {
        setSurvivorError(error)
        return
      }

      setSurvivorText('')
      setSurvivorError(null)
      setSurvivorNotice('SIMULATED MESSAGE RECEIVED.')
    } finally {
      submitLockRef.current = false
    }
  }

  const messagesForLocality = [...props.survivorMessages]
    .filter((message) => message.localityId === selectedLocalityId)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))

  return (
    <div className="space-y-4 leading-snug">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#17234a] pb-2">
        <p className="text-[#7fc4ee]">
          LOCAL DEMO NETWORK · {props.broadcasts.length} BROADCASTS · {props.survivorMessages.length} SURVIVOR MESSAGES
        </p>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={props.onRunDemo}
            className="text-[#f08a1c] underline hover:text-white cursor-pointer"
          >
            [RUN COMMUNICATIONS DEMO]
          </button>
          <button
            type="button"
            onClick={props.onResetDemo}
            className="text-[#7fc4ee] underline hover:text-white cursor-pointer"
          >
            [RESET DEMO]
          </button>
        </div>
      </div>

      <p className="text-[#f08a1c] text-sm">
        SIMULATED DEMONSTRATION DATA · NOT A LIVE EMERGENCY SERVICE
      </p>

      <section className="space-y-2 border-b border-[#17234a] pb-3">
        <h2 className="font-pixel text-[9px] text-[#ffe3b0]">&gt; OPERATOR_BROADCAST_</h2>
        <p className="text-sm text-slate-400">
          AUTHORITY posts require the simulated operator role. Survivor messages cannot create authority broadcasts.
        </p>
        <label className="flex items-center gap-2 text-[#7fc4ee] cursor-pointer">
          <input
            type="checkbox"
            checked={props.operatorAuthorized}
            onChange={(event) => {
              props.onSetOperatorAuthorized(event.target.checked)
              setOperatorError(null)
            }}
            className="accent-[#f08a1c]"
          />
          [SIMULATED DEMO OPERATOR AUTHORIZED]
        </label>

        <form onSubmit={handleCreateBroadcast} className="space-y-2">
          <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto_auto] gap-2">
            <label className="flex items-center gap-2">
              TITLE
              <input
                className={`${fieldClass} flex-1`}
                value={operatorTitle}
                onChange={(event) => setOperatorTitle(event.target.value)}
                maxLength={64}
                required
                aria-label="Broadcast title"
              />
            </label>
            <label className="flex items-center gap-2">
              SEVERITY
              <select
                className={fieldClass}
                value={operatorSeverity}
                onChange={(event) => setOperatorSeverity(event.target.value as BroadcastSeverity)}
                aria-label="Broadcast severity"
              >
                {BROADCAST_SEVERITIES.map((severity) => <option key={severity}>{severity}</option>)}
              </select>
            </label>
            <label className="flex items-center gap-2">
              CATEGORY
              <select
                className={fieldClass}
                value={operatorCategory}
                onChange={(event) => setOperatorCategory(event.target.value as BroadcastCategory)}
                aria-label="Broadcast category"
              >
                {BROADCAST_CATEGORIES.map((category) => <option key={category}>{category}</option>)}
              </select>
            </label>
          </div>

          <label className="flex flex-col gap-1">
            MESSAGE
            <textarea
              className={`${fieldClass} min-h-16 resize-y`}
              value={operatorMessage}
              onChange={(event) => setOperatorMessage(event.target.value)}
              maxLength={MESSAGE_LIMIT}
              required
              aria-label="Broadcast message"
            />
            <span className="text-right text-sm text-slate-400">
              {operatorMessage.length}/{MESSAGE_LIMIT}
            </span>
          </label>

          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-1">
              SCOPE
              <select
                className={fieldClass}
                value={scopeLevel}
                onChange={(event) => setScopeLevel(event.target.value as BroadcastScopeLevel)}
                aria-label="Broadcast geographic scope"
              >
                <option value="GLOBAL">GLOBAL</option>
                <option value="REGIONAL">REGIONAL</option>
                <option value="LOCALITY">LOCALITY</option>
              </select>
            </label>
            {scopeLevel === 'REGIONAL' && (
              <label className="flex items-center gap-1">
                REGION
                <select
                  className={fieldClass}
                  value={scopeRegion}
                  onChange={(event) => setScopeRegion(event.target.value)}
                  aria-label="Broadcast region"
                >
                  {regionalOptions.map((region) => <option key={region}>{region}</option>)}
                </select>
              </label>
            )}
            {scopeLevel === 'LOCALITY' && (
              <label className="flex items-center gap-1">
                LOCALITY
                <select
                  className={fieldClass}
                  value={scopeLocalityId}
                  onChange={(event) => setScopeLocalityId(event.target.value)}
                  aria-label="Broadcast locality"
                >
                  {POPULATION_LOCALITY_DEMO_DATA.map((locality) => (
                    <option key={locality.id} value={locality.id}>{locality.locality}</option>
                  ))}
                </select>
              </label>
            )}
            <label className="flex items-center gap-1">
              EXPIRES
              <select
                className={fieldClass}
                value={expiryMinutes}
                onChange={(event) => setExpiryMinutes(event.target.value)}
                aria-label="Broadcast expiry"
              >
                <option value="15">15 MIN</option>
                <option value="30">30 MIN</option>
                <option value="60">60 MIN</option>
                <option value="NEVER">NEVER</option>
              </select>
            </label>
            <button
              type="submit"
              disabled={!props.operatorAuthorized}
              className="text-[#ffe3b0] underline enabled:hover:text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              [TRANSMIT AUTHORITY BROADCAST]
            </button>
          </div>
          {operatorError && <p role="alert" className="text-[#ff6b6b]">{operatorError}</p>}
        </form>
      </section>

      <section className="space-y-2 border-b border-[#17234a] pb-3">
        <h2 className="font-pixel text-[9px] text-[#ffe3b0]">&gt; BROADCAST_FEED_</h2>
        <BroadcastFeedModule
          broadcasts={props.broadcasts}
          onMarkRead={props.onMarkBroadcastRead}
          onAcknowledge={props.onAcknowledgeBroadcast}
        />
      </section>

      <section className="space-y-2 border-b border-[#17234a] pb-3">
        <h2 className="font-pixel text-[9px] text-[#ffe3b0]">&gt; SURVIVOR_CHANNEL_</h2>
        <p className="text-sm text-slate-400">
          SIMULATED DEMO MESSAGES · locality shown approximately · exact coordinates are never collected here
        </p>
        <form onSubmit={handleSubmitSurvivorMessage} className="space-y-2">
          <div className="flex flex-wrap gap-2 items-center">
            <label className="flex items-center gap-1">
              LOCALITY
              <select
                className={fieldClass}
                value={selectedLocalityId}
                onChange={(event) => setSelectedLocalityId(event.target.value)}
                aria-label="Survivor message locality"
              >
                {POPULATION_LOCALITY_DEMO_DATA.map((locality) => (
                  <option key={locality.id} value={locality.id}>{locality.locality}</option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-1">
              CATEGORY
              <select
                className={fieldClass}
                value={survivorCategory}
                onChange={(event) =>
                  setSurvivorCategory(event.target.value as SurvivorMessageCategory)
                }
                aria-label="Survivor message category"
              >
                {SURVIVOR_CATEGORIES.map((category) => <option key={category}>{category}</option>)}
              </select>
            </label>
          </div>
          <label className="flex flex-col gap-1">
            MESSAGE
            <textarea
              className={`${fieldClass} min-h-16 resize-y`}
              value={survivorText}
              onChange={(event) => {
                setSurvivorText(event.target.value)
                setSurvivorNotice(null)
              }}
              maxLength={MESSAGE_LIMIT}
              required
              aria-label="Survivor message text"
              placeholder="SHARE A SHORT LOCAL UPDATE..."
            />
            <span className="text-right text-sm text-slate-400">
              {survivorText.length}/{MESSAGE_LIMIT}
            </span>
          </label>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="flex items-center gap-2 text-sm text-[#7fc4ee] cursor-pointer">
              <input
                type="checkbox"
                checked={alsoBroadcast}
                onChange={(event) => setAlsoBroadcast(event.target.checked)}
                className="accent-[#f08a1c]"
              />
              SHARE AS SURVIVOR-SOURCED LOCAL BROADCAST
            </label>
            <button
              type="submit"
              className="text-[#ffe3b0] underline hover:text-white cursor-pointer"
            >
              [SUBMIT SURVIVOR MESSAGE]
            </button>
          </div>
          {survivorError && <p role="alert" className="text-[#ff6b6b]">{survivorError}</p>}
          {survivorNotice && <p role="status" className="text-[#4caf6a]">{survivorNotice}</p>}
        </form>

        <label className="flex items-center gap-1 text-sm text-[#7fc4ee]">
          READ LOCALITY
          <select
            className={fieldClass}
            value={selectedLocalityId}
            onChange={(event) => setSelectedLocalityId(event.target.value)}
            aria-label="Read survivor messages by locality"
          >
            {POPULATION_LOCALITY_DEMO_DATA.map((locality) => (
              <option key={locality.id} value={locality.id}>{locality.locality}</option>
            ))}
          </select>
        </label>
        <div className="divide-y divide-[#17234a]">
          {messagesForLocality.map((message) => (
            <article key={message.id} className="py-2">
              <div className="flex flex-wrap justify-between gap-1 text-sm text-[#7fc4ee]">
                <span>[SIMULATED {message.category}] · {message.locality}</span>
                <time dateTime={message.createdAt}>
                  {new Date(message.createdAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </time>
              </div>
              <p className="break-words text-slate-200">{message.message}</p>
              <div className="flex justify-end">
                {message.reportedAt ? (
                  <span className="text-[#f08a1c] text-sm">[REPORTED FOR REVIEW]</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => props.onReportSurvivorMessage(message.id)}
                    className="text-[#7fc4ee] underline hover:text-white cursor-pointer text-sm"
                  >
                    [REPORT INAPPROPRIATE]
                  </button>
                )}
              </div>
            </article>
          ))}
          {messagesForLocality.length === 0 && (
            <p className="py-2 text-[#7fc4ee]">NO MESSAGES FOR {selectedLocality.locality.toUpperCase()}.</p>
          )}
        </div>
      </section>
    </div>
  )
}
