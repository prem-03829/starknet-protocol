import React from 'react'
import { PixelHexSafe, PixelHexThreat, PixelTvIcon } from './PixelArt'

export interface CategoryFilterState {
  safeZones: boolean
  threats: boolean
  operations: boolean
}

interface CategoryFiltersProps {
  filters: CategoryFilterState
  onToggle: (key: keyof CategoryFilterState) => void
}

const TAG_CLIP = 'polygon(0 0, calc(100% - 11px) 0, 100% 50%, calc(100% - 11px) 100%, 0 100%)'

export const CategoryFilters: React.FC<CategoryFiltersProps> = ({ filters, onToggle }) => {
  const items: {
    key: keyof CategoryFilterState
    label: string
    tooltip: string
    icon: React.ReactNode
    bg: string
    text: string
    bevelLight: string
    bevelDark: string
  }[] = [
    {
      key: 'safeZones',
      label: 'SAFE',
      tooltip: 'Toggle Safe Zones & Shelters',
      icon: <PixelHexSafe size={24} />,
      bg: '#4caf6a',
      text: '#071c0e',
      bevelLight: '#7ae098',
      bevelDark: '#2c7844',
    },
    {
      key: 'threats',
      label: 'THREATS',
      tooltip: 'Toggle Threats & Danger Zones',
      icon: <PixelHexThreat size={24} />,
      bg: '#d33a3a',
      text: '#fff2d9',
      bevelLight: '#ff7878',
      bevelDark: '#8f1d1d',
    },
    {
      key: 'operations',
      label: 'OPS',
      tooltip: 'Toggle Avengers, SOS & Routes',
      icon: <PixelTvIcon size={24} />,
      bg: '#ffe3b0',
      text: '#17234a',
      bevelLight: '#ffffff',
      bevelDark: '#d9b16a',
    },
  ]

  return (
    <div
      className="flex flex-row md:flex-col gap-1.5 md:gap-2.5 select-none"
      role="group"
      aria-label="Map Category Filters"
    >
      {items.map((item) => {
        const active = filters[item.key]
        return (
          <button
            key={item.key}
            type="button"
            onClick={() => onToggle(item.key)}
            aria-pressed={active}
            title={item.tooltip}
            className={`group relative cursor-pointer touch-manipulation transition-transform duration-75 active:translate-y-[2px] ${
              active ? 'md:translate-x-0 opacity-100' : 'md:translate-x-1.5 opacity-60 hover:opacity-90'
            }`}
            style={{
              filter: active
                ? 'drop-shadow(3px 3px 0 #060a1c)'
                : 'drop-shadow(1px 1px 0 #060a1c)',
            }}
          >
            {/* Outer dark pixel outline wrapper matching rectangular + pointed triangle shape */}
            <div
              className="hidden md:block p-[3px]"
              style={{
                backgroundColor: '#17234a',
                clipPath: TAG_CLIP,
              }}
            >
              <div
                className="flex flex-col items-center justify-center gap-0.5 pl-2.5 pr-4 py-1.5 min-w-[74px]"
                style={{
                  backgroundColor: active ? item.bg : '#0b1230',
                  color: active ? item.text : '#94a3b8',
                  clipPath: TAG_CLIP,
                  boxShadow: active
                    ? `inset 0 2px 0 ${item.bevelLight}, inset 0 -2px 0 ${item.bevelDark}`
                    : 'inset 2px 2px 0 #050818',
                }}
              >
                {item.icon}
                <span className="font-pixel text-[6px] tracking-wider whitespace-nowrap leading-none">
                  {item.label}
                </span>
              </div>
            </div>

            {/* Compact mobile rectangular tag (no clipping on narrow screens) */}
            <div
              className="flex md:hidden items-center gap-1 px-2 py-1.5 border-3 border-[#17234a]"
              style={{
                backgroundColor: active ? item.bg : '#0b1230',
                color: active ? item.text : '#94a3b8',
                boxShadow: active
                  ? `inset 2px 2px 0 ${item.bevelLight}, inset -2px -2px 0 ${item.bevelDark}`
                  : 'inset 2px 2px 0 #050818',
              }}
            >
              <span className="scale-90 shrink-0">{item.icon}</span>
              <span className="font-pixel text-[6px] tracking-wider whitespace-nowrap leading-none">
                {item.label}
              </span>
            </div>
          </button>
        )
      })}
    </div>
  )
}
