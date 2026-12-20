import React from 'react'

interface ActivityTickerProps {
  messages?: string[]
  doom?: boolean
}

const HEADLINES = [
  'STARK DEFENSE NETWORK ONLINE',
  'GLOBAL THREAT LEVEL ELEVATED',
  'DOOM ACTIVITY DETECTED',
  'EVACUATION ROUTES UPDATED',
  'NEW SAFE ZONES IDENTIFIED',
  'AVENGERS RESPONSE IN PROGRESS',
]

export const ActivityTicker: React.FC<ActivityTickerProps> = () => (
  <div
    className="w-full max-w-[520px] min-w-0 h-9 sm:h-10 bg-[#070c22] border-4 border-[#17234a] shadow-[inset_3px_3px_0_#040716,inset_-3px_-3px_0_#265f8a,3px_3px_0_#060a1c] overflow-hidden flex items-center"
    style={{
      clipPath:
        'polygon(0 4px,4px 4px,4px 0,calc(100% - 4px) 0,calc(100% - 4px) 4px,100% 4px,100% calc(100% - 4px),calc(100% - 4px) calc(100% - 4px),calc(100% - 4px) 100%,4px 100%,4px calc(100% - 4px),0 calc(100% - 4px))',
    }}
  >
    <div className="flex-1 overflow-hidden px-3">
      <div className="animate-ticker font-pixel ticker-text tracking-[0.12em] text-[#ffe3b0] uppercase">
        {[...HEADLINES, ...HEADLINES].map((msg, idx) => (
          <span key={idx} className="mx-6 whitespace-nowrap">
            {msg}
          </span>
        ))}
      </div>
    </div>
  </div>
)
