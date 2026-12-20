import React from 'react'
import { PixelArcReactor } from './PixelArt'
import { TitlePlate } from './TitlePlate'
import { ScreenDamage } from './ScreenDamage'
import { ThreatWarningOverlay } from './ThreatWarningOverlay'
import { EmergencyBroadcast } from '../data/communications'

interface ConsoleFrameProps {
  doom?: boolean
  phaseIndex: number
  threatWarning: { id: number; phaseIndex: number } | null
  criticalBroadcastNotice: EmergencyBroadcast | null
  navOpen?: boolean
  onToggleNav: () => void
  onOpenInfo: () => void
  leftBezel?: React.ReactNode
  leftDrawer?: React.ReactNode
  bottomBezel?: React.ReactNode
  children: React.ReactNode
}

const STEP_BTN_CLIP =
  'polygon(0 4px,4px 4px,4px 0,calc(100% - 4px) 0,calc(100% - 4px) 4px,100% 4px,100% calc(100% - 4px),calc(100% - 4px) calc(100% - 4px),calc(100% - 4px) 100%,4px 100%,4px calc(100% - 4px),0 calc(100% - 4px))'

/** Deliberately stepped 8-bit/16-bit circular silhouette (no smooth border-radius) */
const PIXEL_CIRCLE_CLIP =
  'polygon(30% 0%, 70% 0%, 70% 7%, 83% 7%, 83% 17%, 93% 17%, 93% 30%, 100% 30%, 100% 70%, 93% 70%, 93% 83%, 83% 83%, 83% 93%, 70% 93%, 70% 100%, 30% 100%, 30% 93%, 17% 93%, 17% 83%, 7% 83%, 7% 70%, 0% 70%, 0% 30%, 7% 30%, 7% 17%, 17% 17%, 17% 7%, 30% 7%)'

export const ConsoleFrame: React.FC<ConsoleFrameProps> = ({
  doom = false,
  phaseIndex,
  threatWarning,
  criticalBroadcastNotice,
  navOpen = false,
  onToggleNav,
  onOpenInfo,
  leftBezel,
  leftDrawer,
  bottomBezel,
  children,
}) => {
  return (
    <div className="relative z-10 w-full max-w-[1440px] flex-1 min-h-0 flex flex-col">
      {/* Main Console Frame Body (thin, straight top bezel with locally hanging logo plate) */}
      <div className="console-outer relative z-20 flex-1 min-h-0 md:pl-8 lg:pl-10 pl-2 pr-2 sm:pr-3 pt-2 sm:pt-2.5 pb-2.5 sm:pb-3.5 flex flex-col gap-2 sm:gap-2.5">
        {/* Central Stepped Bezel Cradle & Fitted Logo Plate (flush with straight top bezel) */}
        <div className="absolute -top-[4px] left-1/2 -translate-x-1/2 z-30 max-w-[calc(100%-5.5rem)] flex justify-center">
          <TitlePlate doom={doom} />
        </div>

        {/* Top-right Stepped Pixel Info / Layers Button (anchored to thin top bezel) */}
        <button
          onClick={onOpenInfo}
          aria-label="Open Information and Layer Controls"
          title="Operational Info & Filters"
          className="absolute -top-2 -right-1.5 sm:-top-3 sm:-right-2.5 z-30 w-9 h-9 sm:w-10 sm:h-10 bg-[#ffe3b0] border-4 border-[#17234a] shadow-[inset_2px_2px_0_#ffffff,inset_-2px_-2px_0_#d9b16a,2px_2px_0_#060a1c] flex items-center justify-center hover:bg-white active:translate-y-[2px] cursor-pointer touch-manipulation shrink-0"
          style={{ clipPath: STEP_BTN_CLIP }}
        >
          <PixelArcReactor size={20} doom={doom} />
        </button>

        {/* Left Bezel Physical Category Pins (Desktop/Tablet: protruding off left outer bezel) */}
        {leftBezel && (
          <div className="hidden md:flex absolute -left-5 lg:-left-6 top-1/2 -translate-y-1/2 z-30">
            {leftBezel}
          </div>
        )}

        {/* Mobile Horizontal Pin Row (Mounted inside upper bezel, below locally hanging title) */}
        {leftBezel && (
          <div className="flex md:hidden justify-center pt-10 z-20">
            {leftBezel}
          </div>
        )}

        {/* Inner Map Screen + Top-Left Stepped Pixel Settings Control */}
        <div className="relative flex-1 min-h-0 flex flex-col">
          {/* Bulky Physical Pixelated Circular Hamburger/Close Button: anchored to extreme top-left corner */}
          <button
            type="button"
            onClick={onToggleNav}
            aria-label={navOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
            aria-expanded={navOpen}
            title={navOpen ? 'Close Menu' : 'Navigation Menu'}
            className="group absolute -top-3 -left-2.5 sm:-top-3.5 sm:-left-3.5 z-30 w-11 h-11 sm:w-12 sm:h-12 md:w-[52px] md:h-[52px] cursor-pointer touch-manipulation transition-all duration-75 drop-shadow-[4px_4px_0_#060a1c] active:translate-x-[2px] active:translate-y-[2px] active:drop-shadow-[1px_1px_0_#060a1c]"
          >
            {/* Thick dark pixel outline */}
            <span
              className="flex items-center justify-center w-full h-full p-[3.5px] bg-[#17234a]"
              style={{ clipPath: PIXEL_CIRCLE_CLIP }}
            >
              {/* Raised orange pixel bevel ring */}
              <span
                className="flex items-center justify-center w-full h-full p-[4px] bg-[#f08a1c] group-hover:bg-[#ff9c33] shadow-[inset_3px_3px_0_#ffb75e,inset_-3px_-3px_0_#b85f0b] group-active:shadow-[inset_3px_3px_0_#b85f0b,inset_-2px_-2px_0_#ffb75e]"
                style={{ clipPath: PIXEL_CIRCLE_CLIP }}
              >
                {/* Recessed dark navy core with 3-bar hamburger -> X animation */}
                <span
                  className="flex items-center justify-center w-full h-full bg-[#0b1230] shadow-[inset_2px_2px_0_#050818] group-active:bg-[#070c22]"
                  style={{ clipPath: PIXEL_CIRCLE_CLIP }}
                >
                  <span className="relative w-5 h-3.5 flex flex-col justify-between items-center" aria-hidden="true">
                    <span
                      className={`block w-5 h-[3px] bg-[#ffe3b0] transition-transform duration-150 ease-linear origin-center ${
                        navOpen ? 'translate-y-[5.5px] rotate-45' : ''
                      }`}
                    />
                    <span
                      className={`block w-5 h-[3px] bg-[#ffe3b0] transition-all duration-100 ease-linear ${
                        navOpen ? 'opacity-0 scale-x-0' : 'opacity-100 scale-x-100'
                      }`}
                    />
                    <span
                      className={`block w-5 h-[3px] bg-[#ffe3b0] transition-transform duration-150 ease-linear origin-center ${
                        navOpen ? '-translate-y-[5.5px] -rotate-45' : ''
                      }`}
                    />
                  </span>
                </span>
              </span>
            </span>
          </button>

          <div className="console-inner relative z-0 flex-1 min-h-0 overflow-hidden flex flex-col isolate">
            {children}
            <ScreenDamage phaseIndex={phaseIndex} />
            {leftDrawer}
            {threatWarning && (
              <ThreatWarningOverlay
                key={threatWarning.id}
                phaseIndex={threatWarning.phaseIndex}
                warningId={threatWarning.id}
              />
            )}
            {criticalBroadcastNotice && !threatWarning && (
              <div
                key={criticalBroadcastNotice.id}
                role="status"
                aria-live="polite"
                className="absolute top-2 right-2 z-[35] w-[88%] max-w-[360px] pointer-events-none border-2 border-[#d33a3a] bg-[#26090e]/95 px-2.5 py-2 shadow-[3px_3px_0_#060a1c] font-retro text-base text-white"
              >
                <p className="font-pixel text-[8px] text-[#ff6b6b]">
                  CRITICAL BROADCAST · {criticalBroadcastNotice.category}
                </p>
                <p className="text-[#ffe3b0] break-words">{criticalBroadcastNotice.title}</p>
                <p className="text-sm text-slate-300">
                  {criticalBroadcastNotice.scope.locality ??
                    criticalBroadcastNotice.scope.region ??
                    'GLOBAL'}{' '}
                  · SIMULATED
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Thick Bottom Console Bezel Housing Compact Marquee & Sound Toggle */}
        {bottomBezel && (
          <div className="relative z-20 flex items-center justify-center gap-3 sm:gap-4 px-2 sm:px-4 pt-1 sm:pt-1.5 pb-0.5 min-h-[48px] sm:min-h-[54px]">
            {bottomBezel}
          </div>
        )}
      </div>
    </div>
  )
}
