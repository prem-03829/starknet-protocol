import React from 'react'
import { PixelArcReactor } from './PixelArt'

interface TitlePlateProps {
  doom?: boolean
}

/**
 * Curved retro-console bezel cradle + fitted A.E.G.I.S. nameplate.
 * Connects flush to the straight top bezel with broader, smoother
 * bottom curves and chunky layered bevels around the recessed nameplate.
 */
export const TitlePlate: React.FC<TitlePlateProps> = ({ doom = false }) => {
  const bezelBg = doom ? '#2e8a5c' : '#3f8fc4'
  const bevelTop = doom ? '#5fe09b' : '#7fc4ee'
  const bevelBot = doom ? '#1e5f3e' : '#265f8a'

  return (
    <div
      className="relative inline-flex select-none max-w-full"
      style={{
        filter:
          'drop-shadow(0 4px 0 #060a1c)',
      }}
    >
      {/* Curved blue bezel extension wrapping downward around the logo plate */}
      <div
        className="px-3.5 sm:px-5 pt-1 pb-2 sm:pb-2.5 border-x-4 border-b-4 border-[#17234a] rounded-b-[16px]"
        style={{
          backgroundColor: bezelBg,
          boxShadow: `inset 0 4px 0 ${bevelTop}, inset -3px -3px 0 ${bevelBot}, inset 3px 0 0 ${bevelTop}`,
        }}
      >
        {/* Fitted recessed dark nameplate */}
        <div
          className="flex flex-col items-center justify-center px-3.5 sm:px-6 py-1 bg-[#0b1230] border-3 border-[#17234a] rounded-b-[10px] rounded-t-[4px]"
          style={{
            boxShadow: doom
              ? 'inset 0 3px 0 #040d09, inset 0 -2px 0 #1e5f3e'
              : 'inset 0 3px 0 #05091a, inset 0 -2px 0 #1c2c5c',
          }}
        >
          <div className="flex items-center justify-center gap-1.5 sm:gap-2">
            <PixelArcReactor size={15} doom={doom} className="shrink-0" />
            <span className="font-pixel title-plate-text tracking-[0.14em] sm:tracking-[0.2em] text-[#ffe3b0] whitespace-nowrap">
              A.E.G.I.S.
            </span>
            <PixelArcReactor size={15} doom={doom} className="hidden min-[380px]:block shrink-0" />
          </div>
          <span className="block text-center font-retro title-plate-sub tracking-[0.14em] sm:tracking-[0.2em] text-[#7fc4ee] uppercase leading-none mt-0.5 truncate max-w-full">
            STARK DEFENSE NETWORK
          </span>
        </div>
      </div>
    </div>
  )
}
