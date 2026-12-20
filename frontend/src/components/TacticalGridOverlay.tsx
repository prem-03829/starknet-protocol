import React from 'react'
import { MapBounds } from './TacticalRadar'

interface TacticalGridOverlayProps {
  bounds: MapBounds
  doom?: boolean
}

const ROWS = 3
const COLS = 7
const TOP_TICKS = 42 // 6 ticks per column
const LEFT_TICKS = 24 // 8 ticks per row

function formatLng(lng: number): string {
  const wrapped = ((((lng + 180) % 360) + 360) % 360) - 180
  const abs = Math.abs(wrapped)
  const dir = wrapped >= 0 ? 'E' : 'W'
  return `${abs < 10 ? abs.toFixed(1) : Math.round(abs)}°${dir}`
}

function formatLat(lat: number): string {
  const clamped = Math.max(-85, Math.min(85, lat))
  const abs = Math.abs(clamped)
  const dir = clamped >= 0 ? 'N' : 'S'
  return `${abs < 10 ? abs.toFixed(1) : Math.round(abs)}°${dir}`
}

export const TacticalGridOverlay: React.FC<TacticalGridOverlayProps> = ({
  bounds,
  doom = false,
}) => {
  const lineColor = doom ? '#5fe09b' : '#7fc4ee'
  const mutedColor = doom ? '#2e8a5c' : '#3f8fc4'
  const lngSpan = bounds.east - bounds.west
  const latSpan = bounds.north - bounds.south

  return (
    <div
      className="pointer-events-none absolute inset-0 z-[5] select-none overflow-hidden"
      aria-hidden="true"
    >
      {/* Exact 3 × 7 Semi-Transparent Grid */}
      <div
        className="absolute inset-0 grid"
        style={{
          gridTemplateColumns: `repeat(${COLS}, 1fr)`,
          gridTemplateRows: `repeat(${ROWS}, 1fr)`,
        }}
      >
        {Array.from({ length: ROWS * COLS }).map((_, idx) => {
          const row = Math.floor(idx / COLS)
          const col = idx % COLS
          return (
            <div
              key={idx}
              className="relative"
              style={{
                borderRight: col < COLS - 1 ? `1px solid ${mutedColor}44` : undefined,
                borderBottom: row < ROWS - 1 ? `1px solid ${mutedColor}44` : undefined,
              }}
            >
              {/* Small crosshair pixel tick at top-left cell intersection */}
              {row > 0 && col > 0 && (
                <span
                  className="absolute -top-[2px] -left-[2px] w-[4px] h-[4px] opacity-45"
                  style={{ backgroundColor: lineColor }}
                />
              )}
              {/* Restrained sector coordinate tag on desktop/tablet */}
              <span
                className="hidden sm:block absolute bottom-1 right-1.5 font-retro text-[10px] opacity-30 tracking-wider"
                style={{ color: lineColor }}
              >
                {row + 1}×{col + 1}
              </span>
            </div>
          )
        })}
      </div>

      {/* Top Edge Pixelated Ruler Scale (inset cleanly from bezel) */}
      <div
        className="absolute top-2 left-3 right-3 h-5 flex flex-col justify-start"
        style={{
          borderBottom: `1px solid ${mutedColor}55`,
          background: 'linear-gradient(180deg, rgba(11,18,48,0.45) 0%, transparent 100%)',
        }}
      >
        <div className="relative w-full h-2.5 flex items-start justify-between">
          {Array.from({ length: TOP_TICKS + 1 }).map((_, i) => {
            const isMajor = i % 6 === 0
            const isMid = i % 3 === 0
            return (
              <span
                key={i}
                style={{
                  width: isMajor ? '2px' : '1px',
                  height: isMajor ? '9px' : isMid ? '6px' : '4px',
                  backgroundColor: isMajor ? lineColor : mutedColor,
                  opacity: isMajor ? 0.72 : 0.45,
                }}
              />
            )
          })}
        </div>
        {/* Dynamic Longitude Labels */}
        <div className="hidden min-[420px]:flex justify-between px-4 -mt-0.5">
          {Array.from({ length: COLS }).map((_, col) => {
            const lng = bounds.west + ((col + 0.5) / COLS) * lngSpan
            return (
              <span
                key={col}
                className={`font-retro text-[11px] leading-none opacity-65 tracking-wide ${
                  col % 2 === 1 ? 'hidden md:inline' : ''
                }`}
                style={{ color: lineColor }}
              >
                {formatLng(lng)}
              </span>
            )
          })}
        </div>
      </div>

      {/* Left Edge Pixelated Ruler Scale (inset cleanly from bezel) */}
      <div
        className="absolute left-2 top-3 bottom-3 w-7 flex flex-row items-stretch"
        style={{
          borderRight: `1px solid ${mutedColor}55`,
          background: 'linear-gradient(90deg, rgba(11,18,48,0.45) 0%, transparent 100%)',
        }}
      >
        <div className="relative h-full w-2.5 flex flex-col items-start justify-between">
          {Array.from({ length: LEFT_TICKS + 1 }).map((_, i) => {
            const isMajor = i % 8 === 0
            const isMid = i % 4 === 0
            return (
              <span
                key={i}
                style={{
                  height: isMajor ? '2px' : '1px',
                  width: isMajor ? '9px' : isMid ? '6px' : '4px',
                  backgroundColor: isMajor ? lineColor : mutedColor,
                  opacity: isMajor ? 0.72 : 0.45,
                }}
              />
            )
          })}
        </div>
        {/* Dynamic Latitude Labels */}
        <div className="hidden sm:flex flex-col justify-around py-4 -ml-0.5">
          {Array.from({ length: ROWS }).map((_, row) => {
            const lat = bounds.north - ((row + 0.5) / ROWS) * latSpan
            return (
              <span
                key={row}
                className="font-retro text-[11px] leading-none opacity-65 whitespace-nowrap"
                style={{ color: lineColor }}
              >
                {formatLat(lat)}
              </span>
            )
          })}
        </div>
      </div>
    </div>
  )
}
