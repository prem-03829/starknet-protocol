import React, { useEffect, useMemo, useState } from 'react'
import { BRAND_ASSETS } from '../data/assets'

interface BootSequenceProps {
  mapReady: boolean
  mapError: string | null
  onComplete: () => void
  onRetry: () => void
}

const STAGES = [
  { tag: 'SYS', text: 'STARK INDUSTRIES SYSTEMS INITIALIZING' },
  { tag: 'LINK', text: 'GLOBAL MAP SOURCE CONFIGURED // OPENSTREETMAP' },
  { tag: 'MAP', text: 'LOADING TACTICAL MAP ENGINE' },
  { tag: 'INTEL', text: 'THREAT INTELLIGENCE // LOCAL DEMO DATA' },
  { tag: 'EVAC', text: 'EVACUATION NETWORK // SIMULATED DATA' },
]

const SEGMENT_COUNT = 16

const getReducedMotionPreference = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

const ReactorIndicator: React.FC<{ progress: number; online: boolean; failed: boolean }> = ({
  progress,
  online,
  failed,
}) => {
  const activeSegments = Math.ceil((progress / 100) * SEGMENT_COUNT)
  const color = failed ? '#d33a3a' : online ? '#4caf6a' : '#7fc4ee'

  return (
    <svg
      className="boot-reactor-indicator"
      viewBox="0 0 100 100"
      role="img"
      aria-label={`System initialization ${progress}%`}
    >
      <circle cx="50" cy="50" r="46" fill="none" stroke="#17234a" strokeWidth="1" />
      <circle cx="50" cy="50" r="38" fill="none" stroke="#3f8fc4" strokeOpacity=".35" strokeWidth="1" />
      <g className="boot-reactor-rotor">
        {Array.from({ length: SEGMENT_COUNT }, (_, index) => (
          <path
            key={index}
            d="M50 5v8"
            transform={`rotate(${(360 / SEGMENT_COUNT) * index} 50 50)`}
            stroke={index < activeSegments ? color : '#17234a'}
            strokeWidth="2.5"
            strokeLinecap="square"
          />
        ))}
      </g>
      <circle cx="50" cy="50" r="29" fill="none" stroke="#3f8fc4" strokeWidth="1.5" />
      <path
        d="m50 31 16 9v20l-16 9-16-9V40z"
        fill="#0b1230"
        stroke={color}
        strokeWidth="2"
        strokeLinejoin="miter"
      />
      <circle cx="50" cy="50" r="7" fill={color} fillOpacity={online ? '.9' : '.45'} />
      <circle cx="50" cy="50" r="2" fill="#ffe3b0" />
    </svg>
  )
}

export const BootSequence: React.FC<BootSequenceProps> = ({
  mapReady,
  mapError,
  onComplete,
  onRetry,
}) => {
  const [leaving, setLeaving] = useState(false)
  const progress = mapReady ? 100 : 80

  useEffect(() => {
    if (!mapReady) return

    setLeaving(true)
    const transitionDuration = getReducedMotionPreference() ? 0 : 360
    const timer = window.setTimeout(onComplete, transitionDuration)
    return () => window.clearTimeout(timer)
  }, [mapReady, onComplete])

  const stages = useMemo(
    () =>
      STAGES.map((stage, index) => {
        if (index === 2) {
          return {
            ...stage,
            status: mapError ? 'FAILED' : mapReady ? 'READY' : 'INITIALIZING',
          }
        }
        return {
          ...stage,
          status: 'READY',
        }
      }),
    [mapError, mapReady],
  )

  return (
    <div
      className={`boot-sequence ${leaving ? 'boot-sequence--leaving' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="A.E.G.I.S. system initialization"
    >
      <div className="boot-sequence-grid" aria-hidden="true" />
      <div className="boot-sequence-frame boot-sequence-frame--top" aria-hidden="true" />
      <div className="boot-sequence-frame boot-sequence-frame--bottom" aria-hidden="true" />

      <header className="boot-sequence-header">
        <span>A.E.G.I.S. / SECURE STARTUP</span>
        <span className="boot-sequence-mode">LOCAL DEMONSTRATION MODE</span>
      </header>

      <main className="boot-sequence-main">
        <img
          src={BRAND_ASSETS.aegisWordmark.src}
          alt={BRAND_ASSETS.aegisWordmark.label}
          className="boot-sequence-wordmark"
        />
        <p className="boot-sequence-subtitle">STARK DEFENSE NETWORK</p>

        <div className="boot-sequence-core">
          <div className="boot-sequence-core-readout" aria-hidden="true">
            <span>GRID</span>
            <span>LOCAL</span>
          </div>
          <ReactorIndicator progress={progress} online={mapReady} failed={Boolean(mapError)} />
          <div className="boot-sequence-core-readout" aria-hidden="true">
            <span>MAP</span>
            <span>{mapError ? 'ERROR' : mapReady ? 'READY' : 'INIT'}</span>
          </div>
        </div>

        <div className="boot-sequence-status">
          <span className={mapError ? 'boot-sequence-status--error' : ''}>
            {mapError ? 'TACTICAL MAP ENGINE FAILED' : mapReady ? 'A.E.G.I.S. SYSTEM ONLINE' : 'INITIALIZING LOCAL SYSTEMS'}
          </span>
          <span>{progress}%</span>
        </div>
        <div
          className="boot-sequence-progress"
          role="progressbar"
          aria-label="Initialization stages complete"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          {Array.from({ length: SEGMENT_COUNT }, (_, index) => (
            <span
              key={index}
              className={index < Math.ceil((progress / 100) * SEGMENT_COUNT) ? 'is-lit' : ''}
              style={{ '--boot-progress-color': mapError ? '#d33a3a' : '#7fc4ee' } as React.CSSProperties}
            />
          ))}
        </div>

        <section className="boot-sequence-log" aria-label="Initialization log">
          <div className="boot-sequence-log-title">
            <span>INITIALIZATION LOG</span>
            <span>{mapError ? 'FAULT' : mapReady ? 'COMPLETE' : 'RUNNING'}</span>
          </div>
          {stages.map((stage, index) => (
            <div
              key={stage.tag}
              className={`boot-sequence-log-line ${stage.status === 'FAILED' ? 'is-failed' : ''}`}
              style={{ '--boot-line-index': index } as React.CSSProperties}
            >
              <span className="boot-sequence-log-tag">[{stage.tag}]</span>
              <span className="boot-sequence-log-text">{stage.text}</span>
              <span className="boot-sequence-log-result">{stage.status}</span>
            </div>
          ))}
          {mapReady && (
            <div className="boot-sequence-log-line is-online">
              <span className="boot-sequence-log-tag">[SYS]</span>
              <span className="boot-sequence-log-text">A.E.G.I.S. SYSTEM ONLINE</span>
              <span className="boot-sequence-log-result">READY</span>
            </div>
          )}
        </section>

        {mapError && (
          <div className="boot-sequence-error" role="alert">
            <p>TACTICAL MAP INITIALIZATION FAILED</p>
            <p>{mapError}</p>
            <button type="button" onClick={onRetry}>
              [RETRY MAP ENGINE]
            </button>
            <button type="button" onClick={onComplete}>
              [OPEN CONSOLE WITHOUT MAP]
            </button>
          </div>
        )}

        <p className="boot-sequence-provenance">
          MAP TILES USE AN OPTIONAL EXTERNAL SERVICE / THREAT &amp; EVACUATION DATA ARE SIMULATED
        </p>
      </main>

      {!mapError && !mapReady && (
        <button
          type="button"
          className="boot-sequence-continue"
          onClick={onComplete}
        >
          [CONTINUE TO CONSOLE]
        </button>
      )}
    </div>
  )
}
