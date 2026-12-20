import React from 'react'
import { DOOM_PHASES } from '../data/intel'

interface ThreatWarningOverlayProps {
  phaseIndex: number
  warningId: number
}

const PHASE_MESSAGES: Record<number, string> = {
  1: 'UNIDENTIFIED THREAT DETECTED',
  2: 'GLOBAL THREAT LEVEL ELEVATED',
  3: 'STARK DEFENSE NETWORK COMPROMISED',
  4: 'CRITICAL THREAT // DOOM HAS ARRIVED',
}

export const ThreatWarningOverlay: React.FC<ThreatWarningOverlayProps> = ({
  phaseIndex,
  warningId,
}) => {
  const phase = DOOM_PHASES[phaseIndex]
  const message = PHASE_MESSAGES[phaseIndex]

  if (!phase || !message) return null

  return (
    <div
      className="threat-warning-overlay"
      data-threat-warning
      data-phase={phaseIndex}
      data-warning-id={warningId}
      role="alert"
      aria-live="assertive"
      aria-label={`Warning: ${phase.label}. ${message}`}
    >
      <div className="threat-warning-panel">
        <div className="threat-warning-network">
          STARK DEFENSE NETWORK / EMERGENCY PROTOCOL
        </div>
        <svg
          className="threat-warning-symbol"
          viewBox="0 0 64 58"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M32 3 61 54H3L32 3Z"
            fill="#68151b"
            stroke="#f08a1c"
            strokeWidth="4"
            strokeLinejoin="miter"
          />
          <path
            d="M32 18v17M32 44v1"
            fill="none"
            stroke="#ffe3b0"
            strokeWidth="5"
            strokeLinecap="square"
          />
        </svg>
        <div className="threat-warning-title">WARNING</div>
        <div className="threat-warning-phase">{phase.label}</div>
        <div className="threat-warning-message">{message}</div>
      </div>
    </div>
  )
}
