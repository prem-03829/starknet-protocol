import React, { useEffect } from 'react'

export type RetroPanelId =
  | 'map'
  | 'activity'
  | 'evacuation'
  | 'safe_zones'
  | 'intel'
  | 'avengers'
  | 'sos'
  | 'population'
  | 'comms'
  | 'broadcasts'
  | 'briefing'
  | 'settings'

interface NavigationMenuProps {
  open: boolean
  activePanel: RetroPanelId
  onSelect: (panel: RetroPanelId) => void
  onClose: () => void
}

const MENU_ITEMS: { id: RetroPanelId; label: string; tag: string }[] = [
  { id: 'map', label: 'Global Map', tag: 'MAP' },
  { id: 'evacuation', label: 'Evacuation', tag: 'EVAC' },
  { id: 'safe_zones', label: 'Safe Zones', tag: 'SAFE' },
  { id: 'intel', label: 'Threat Intel', tag: 'FILE' },
  { id: 'avengers', label: 'Avengers Network', tag: 'TEAM' },
  { id: 'sos', label: 'Emergency SOS', tag: 'SOS' },
  { id: 'population', label: 'Population & Evacuation', tag: 'POP' },
  { id: 'comms', label: 'F.R.I.D.A.Y. Comms', tag: 'TERM' },
  { id: 'broadcasts', label: 'Broadcast Centre', tag: 'BCST' },
  { id: 'activity', label: 'Activity Log', tag: 'LOG' },
  { id: 'briefing', label: 'DOOM Simulation', tag: 'SIM' },
  { id: 'settings', label: 'Settings', tag: 'CFG' },
]

export const NavigationMenu: React.FC<NavigationMenuProps> = ({
  open,
  activePanel,
  onSelect,
  onClose,
}) => {
  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  return (
    <div
      className={`absolute inset-0 z-25 transition-opacity duration-200 ${
        open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      aria-hidden={!open}
    >
      <div onClick={onClose} className="absolute inset-0 bg-[#050818]/45" />

      <nav
        role="dialog"
        aria-modal="true"
        aria-label="A.E.G.I.S. Navigation Panel"
        className={`relative h-full w-[min(275px,85vw)] sm:w-[290px] crt-screen-surface border-r-4 border-[#17234a] shadow-[inset_-3px_0_0_#3f8fc4,6px_0_0_#060a1c] pt-12 sm:pt-14 pb-3 px-2.5 flex flex-col overflow-hidden transition-transform duration-200 ease-out ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="crt-static-overlay" aria-hidden="true" />

        <div className="relative z-10 pb-1.5 mb-1.5 border-b-2 border-[#3f8fc4] flex items-center justify-between px-1">
          <span className="font-pixel text-[8px] text-[#ffe3b0] uppercase">
            SYSTEM DIRECTORY
          </span>
          <span className="font-retro text-sm text-[#7fc4ee]">[ESC]</span>
        </div>

        <div className="relative z-10 flex-1 overflow-y-auto hud-scroll divide-y-2 divide-[#17234a] border-2 border-[#17234a] bg-[#070c22]/85">
          {MENU_ITEMS.map((item) => {
            const active = activePanel === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelect(item.id)
                  onClose()
                }}
                className={`w-full min-h-[40px] flex items-center justify-between gap-2 px-2.5 py-2 text-left cursor-pointer touch-manipulation ${
                  active
                    ? 'bg-[#3f8fc4] text-[#0b1230]'
                    : 'text-white hover:bg-[#101c44]'
                }`}
              >
                <span className="font-pixel text-[8px] uppercase truncate">
                  {active ? '> ' : '  '}
                  {item.label}
                </span>
                <span
                  className={`px-1.5 py-0.5 font-retro text-sm leading-none border ${
                    active
                      ? 'bg-[#0b1230] text-[#ffe3b0] border-[#17234a]'
                      : 'bg-[#0b1230] text-[#7fc4ee] border-[#17234a]'
                  }`}
                >
                  {item.tag}
                </span>
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
