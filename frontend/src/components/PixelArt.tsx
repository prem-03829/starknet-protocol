import React from 'react'

interface PixelProps {
  className?: string
  size?: number
}

export const PixelArcReactor: React.FC<PixelProps & { doom?: boolean }> = ({
  className = '',
  size = 24,
  doom = false,
}) => {
  const outer = doom ? '#5fe09b' : '#7fc4ee'
  const core = doom ? '#d7ffea' : '#e6fbff'
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      className={`pixelated ${className}`}
      aria-hidden="true"
    >
      <rect x="5" y="1" width="6" height="2" fill={outer} />
      <rect x="3" y="3" width="2" height="2" fill={outer} />
      <rect x="11" y="3" width="2" height="2" fill={outer} />
      <rect x="1" y="5" width="2" height="6" fill={outer} />
      <rect x="13" y="5" width="2" height="6" fill={outer} />
      <rect x="3" y="11" width="2" height="2" fill={outer} />
      <rect x="11" y="11" width="2" height="2" fill={outer} />
      <rect x="5" y="13" width="6" height="2" fill={outer} />
      <rect x="5" y="4" width="6" height="8" fill="#0b1230" />
      <rect x="4" y="5" width="8" height="6" fill="#0b1230" />
      <rect x="6" y="5" width="4" height="2" fill={outer} />
      <rect x="6" y="9" width="4" height="2" fill={outer} />
      <rect x="6" y="7" width="4" height="2" fill={core} />
    </svg>
  )
}

export const PixelHexSafe: React.FC<PixelProps> = ({ className = '', size = 32 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated ${className}`}
  >
    <rect x="5" y="1" width="6" height="14" fill="#17234a" />
    <rect x="3" y="3" width="10" height="10" fill="#17234a" />
    <rect x="1" y="5" width="14" height="6" fill="#17234a" />
    <rect x="5" y="2" width="6" height="12" fill="#4caf6a" />
    <rect x="3" y="4" width="10" height="8" fill="#4caf6a" />
    <rect x="2" y="5" width="12" height="6" fill="#4caf6a" />
    {/* White Shield */}
    <rect x="5" y="4" width="6" height="5" fill="#ffffff" />
    <rect x="6" y="9" width="4" height="2" fill="#ffffff" />
    <rect x="7" y="11" width="2" height="1" fill="#ffffff" />
  </svg>
)

export const PixelHexThreat: React.FC<PixelProps> = ({ className = '', size = 32 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated ${className}`}
  >
    <rect x="5" y="1" width="6" height="14" fill="#17234a" />
    <rect x="3" y="3" width="10" height="10" fill="#17234a" />
    <rect x="1" y="5" width="14" height="6" fill="#17234a" />
    <rect x="5" y="2" width="6" height="12" fill="#d33a3a" />
    <rect x="3" y="4" width="10" height="8" fill="#d33a3a" />
    <rect x="2" y="5" width="12" height="6" fill="#d33a3a" />
    {/* DOOM Mask / Emblem */}
    <rect x="5" y="4" width="6" height="7" fill="#ffe3b0" />
    <rect x="6" y="6" width="1" height="1" fill="#0b1230" />
    <rect x="9" y="6" width="1" height="1" fill="#0b1230" />
    <rect x="6" y="9" width="4" height="1" fill="#0b1230" />
  </svg>
)

export const PixelTvIcon: React.FC<PixelProps> = ({ className = '', size = 32 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    className={`pixelated ${className}`}
  >
    <rect x="4" y="1" width="2" height="2" fill="#ffe3b0" />
    <rect x="10" y="1" width="2" height="2" fill="#ffe3b0" />
    <rect x="6" y="3" width="4" height="1" fill="#17234a" />
    <rect x="2" y="4" width="12" height="10" fill="#17234a" />
    <rect x="3" y="5" width="10" height="8" fill="#3f8fc4" />
    <rect x="4" y="6" width="6" height="6" fill="#0b1230" />
    <rect x="5" y="7" width="4" height="1" fill="#7fc4ee" />
    <rect x="5" y="9" width="3" height="1" fill="#f08a1c" />
    <rect x="11" y="6" width="1" height="2" fill="#ffe3b0" />
    <rect x="11" y="9" width="1" height="2" fill="#4caf6a" />
  </svg>
)

export const PixelOperatorSprite: React.FC<PixelProps> = ({ className = '' }) => (
  <svg
    width="68"
    height="80"
    viewBox="0 0 17 20"
    shapeRendering="crispEdges"
    className={`pixelated ${className}`}
    aria-label="Stark Rescue Operator Sprite"
  >
    {/* Helmet */}
    <rect x="5" y="1" width="7" height="1" fill="#17234a" />
    <rect x="4" y="2" width="9" height="6" fill="#d33a3a" />
    <rect x="5" y="3" width="7" height="4" fill="#ffe3b0" />
    {/* Glowing Visor */}
    <rect x="6" y="4" width="2" height="1" fill="#7fc4ee" />
    <rect x="9" y="4" width="2" height="1" fill="#7fc4ee" />
    {/* Jaw */}
    <rect x="6" y="6" width="5" height="1" fill="#f08a1c" />
    {/* Torso */}
    <rect x="3" y="8" width="11" height="6" fill="#d33a3a" />
    <rect x="5" y="9" width="7" height="4" fill="#f08a1c" />
    {/* Chest Arc Reactor */}
    <rect x="7" y="10" width="3" height="2" fill="#7fc4ee" />
    <rect x="8" y="10" width="1" height="2" fill="#ffffff" />
    {/* Arms */}
    <rect x="1" y="9" width="2" height="4" fill="#d33a3a" />
    <rect x="14" y="9" width="2" height="4" fill="#d33a3a" />
    <rect x="1" y="13" width="2" height="1" fill="#7fc4ee" />
    <rect x="14" y="13" width="2" height="1" fill="#7fc4ee" />
    {/* Legs */}
    <rect x="4" y="14" width="4" height="5" fill="#d33a3a" />
    <rect x="9" y="14" width="4" height="5" fill="#d33a3a" />
    <rect x="4" y="18" width="4" height="1" fill="#f08a1c" />
    <rect x="9" y="18" width="4" height="1" fill="#f08a1c" />
  </svg>
)
