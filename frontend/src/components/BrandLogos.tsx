import React from 'react'

interface LogoProps {
  className?: string
}

export const StarkLogo: React.FC<LogoProps & { compact?: boolean }> = ({
  className = '',
  compact = false,
}) => (
  <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
    <svg
      viewBox="0 0 40 40"
      className="w-7 h-7 shrink-0"
      fill="none"
      aria-label="Stark Industries Emblem"
    >
      <circle cx="20" cy="20" r="18" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.45" />
      <path d="M20 5L33 12.5V27.5L20 35L7 27.5V12.5L20 5Z" stroke="currentColor" strokeWidth="1.75" />
      <polygon points="20,11 28,26 12,26" stroke="currentColor" strokeWidth="1.75" fill="currentColor" fillOpacity="0.16" />
      <circle cx="20" cy="21" r="2.6" fill="currentColor" />
    </svg>
    {!compact && (
      <div className="flex flex-col leading-none">
        <span className="font-display text-sm font-bold tracking-[0.26em] text-current">
          STARK
        </span>
        <span className="font-mono-tech text-[8.5px] tracking-[0.3em] opacity-70 mt-0.5">
          INDUSTRIES
        </span>
      </div>
    )}
  </div>
)

export const AvengersLogo: React.FC<LogoProps> = ({ className = 'w-7 h-7' }) => (
  <svg
    viewBox="0 0 64 64"
    className={className}
    fill="none"
    aria-label="Avengers Initiative Emblem"
  >
    <circle cx="32" cy="32" r="25" stroke="currentColor" strokeWidth="3.2" />
    <path
      d="M20 52L34 11H41L41 47"
      stroke="currentColor"
      strokeWidth="4.5"
      strokeLinecap="square"
      strokeLinejoin="miter"
    />
    <path
      d="M24 37H43"
      stroke="currentColor"
      strokeWidth="4"
      strokeLinecap="square"
    />
    <polygon points="41,37 49,33 49,41" fill="currentColor" />
    <path d="M34 11L15 55" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.35" />
  </svg>
)

export const ArcReactor: React.FC<{
  size?: number
  doom?: boolean
  className?: string
}> = ({ size = 96, doom = false, className = '' }) => {
  const main = doom ? '#00ff88' : '#00e5ff'
  const core = doom ? '#e8fff3' : '#e6fbff'
  return (
    <div
      className={`relative inline-flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-[0_0_16px_rgba(var(--accent-rgb),0.55)]">
        <defs>
          <radialGradient id={`arcGlow-${doom ? 'd' : 's'}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={core} stopOpacity="1" />
            <stop offset="40%" stopColor={main} stopOpacity="0.8" />
            <stop offset="100%" stopColor={main} stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="60" cy="60" r="56" stroke={main} strokeOpacity="0.22" strokeWidth="1.5" fill="none" />
        <g className="animate-spin-slow" style={{ transformOrigin: '60px 60px' }}>
          <circle
            cx="60"
            cy="60"
            r="48"
            stroke={main}
            strokeWidth="3"
            strokeDasharray="14 8"
            strokeOpacity="0.85"
            fill="none"
          />
        </g>
        <g className="animate-spin-reverse" style={{ transformOrigin: '60px 60px' }}>
          <circle
            cx="60"
            cy="60"
            r="36"
            stroke={main}
            strokeWidth="2"
            strokeDasharray="24 6 4 6"
            strokeOpacity="0.7"
            fill="none"
          />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <rect
              key={deg}
              x="57"
              y="18"
              width="6"
              height="10"
              rx="1"
              fill={main}
              fillOpacity="0.85"
              transform={`rotate(${deg} 60 60)`}
            />
          ))}
        </g>
        <circle cx="60" cy="60" r="24" fill={`url(#arcGlow-${doom ? 'd' : 's'})`} />
        <circle cx="60" cy="60" r="14" stroke={core} strokeWidth="2.5" fill={main} fillOpacity="0.35" />
        <circle cx="60" cy="60" r="6" fill={core} />
      </svg>
    </div>
  )
}

export const DoomCrest: React.FC<LogoProps> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 48 48" className={className} fill="none" aria-label="Latveria Crest">
    <path
      d="M24 4L40 10V24C40 34 32 41 24 44C16 41 8 34 8 24V10L24 4Z"
      stroke="currentColor"
      strokeWidth="2.2"
      fill="currentColor"
      fillOpacity="0.14"
    />
    <path d="M16 17L24 12L32 17L30 30L24 35L18 30L16 17Z" stroke="currentColor" strokeWidth="1.8" />
    <path d="M19 21H22.5L21 23.5H19V21Z" fill="currentColor" />
    <path d="M29 21H25.5L27 23.5H29V21Z" fill="currentColor" />
    <line x1="20" y1="28.5" x2="28" y2="28.5" stroke="currentColor" strokeWidth="1.8" />
  </svg>
)
