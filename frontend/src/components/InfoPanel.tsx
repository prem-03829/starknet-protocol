import React from 'react'
import { Compass, Globe, HelpCircle, Minus, Plus, RotateCcw, X } from 'lucide-react'
import { MAP_PRESETS, MapLayerKey } from '../data/intel'

interface InfoPanelProps {
  layers: Record<MapLayerKey, boolean>
  onToggleLayer: (key: MapLayerKey) => void
  onSelectPreset: (id: string) => void
  onZoomIn: () => void
  onZoomOut: () => void
  onOpenWelcome: () => void
  onReplayBoot: () => void
  onClose: () => void
}

const LAYER_ITEMS: { key: MapLayerKey; label: string; color: string }[] = [
  { key: 'threats', label: 'Verified Threats', color: '#d33a3a' },
  { key: 'unverified', label: 'Unverified Leads', color: '#94a3b8' },
  { key: 'safeZones', label: 'Safe Zones', color: '#4caf6a' },
  { key: 'shelters', label: 'Emergency Shelters', color: '#3f8fc4' },
  { key: 'roads', label: 'Blocked & Caution Roads', color: '#f08a1c' },
  { key: 'routes', label: 'Evacuation Corridors', color: '#7fc4ee' },
  { key: 'avengers', label: 'Avengers Sightings', color: '#ffe3b0' },
  { key: 'sos', label: 'SOS Beacons', color: '#f08a1c' },
  { key: 'population', label: 'Population Density (Simulated)', color: '#d33a3a' },
]

export const InfoPanel: React.FC<InfoPanelProps> = ({
  layers,
  onToggleLayer,
  onSelectPreset,
  onZoomIn,
  onZoomOut,
  onOpenWelcome,
  onReplayBoot,
  onClose,
}) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
    role="dialog"
    aria-modal="true"
    aria-label="Operational Map Layers & Info"
  >
    <div className="pixel-box w-full max-w-md p-4 space-y-4 max-h-[82vh] overflow-y-auto hud-scroll">
      <div className="flex items-center justify-between pb-2.5 border-b-2 border-[#17234a]">
        <h2 className="font-pixel text-[10px] text-[#ffe3b0] uppercase">
          Operational Layers &amp; Info
        </h2>
        <button
          onClick={onClose}
          className="p-1 bg-[#d33a3a] border-2 border-[#17234a] text-white cursor-pointer"
          aria-label="Close Info Panel"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Layer Toggles */}
      <div className="space-y-1.5">
        <p className="font-pixel text-[8px] text-[#7fc4ee] uppercase mb-1">Map Layers</p>
        {LAYER_ITEMS.map((item) => (
          <label
            key={item.key}
            className="flex items-center justify-between px-2.5 py-1.5 bg-[#070c22] border-2 border-[#17234a] cursor-pointer hover:border-[#3f8fc4]"
          >
            <span className="inline-flex items-center gap-2 font-retro text-lg text-white">
              <span className="w-3 h-3 border border-black" style={{ backgroundColor: item.color }} />
              {item.label}
            </span>
            <input
              type="checkbox"
              checked={layers[item.key]}
              onChange={() => onToggleLayer(item.key)}
              className="w-4 h-4 accent-[#f08a1c] cursor-pointer"
            />
          </label>
        ))}
      </div>

      {/* Sector Jumps & Zoom */}
      <div>
        <p className="font-pixel text-[8px] text-[#7fc4ee] uppercase mb-2">Sector &amp; Zoom</p>
        <div className="flex flex-wrap gap-1.5">
          {MAP_PRESETS.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                onSelectPreset(p.id)
                onClose()
              }}
              className="pixel-btn-cream px-2.5 py-1 font-pixel text-[8px] cursor-pointer inline-flex items-center gap-1"
            >
              {p.id === 'global' ? <Globe className="w-3 h-3" /> : <Compass className="w-3 h-3" />}
              {p.label}
            </button>
          ))}
          <button
            onClick={onZoomIn}
            className="pixel-btn-orange px-2.5 py-1 font-pixel text-[8px] cursor-pointer inline-flex items-center gap-1"
          >
            <Plus className="w-3 h-3" /> IN
          </button>
          <button
            onClick={onZoomOut}
            className="pixel-btn-orange px-2.5 py-1 font-pixel text-[8px] cursor-pointer inline-flex items-center gap-1"
          >
            <Minus className="w-3 h-3" /> OUT
          </button>
        </div>
      </div>

      {/* Help & Boot Replay */}
      <div className="flex items-center justify-between gap-2 pt-2 border-t-2 border-[#17234a]">
        <button
          onClick={() => {
            onClose()
            onOpenWelcome()
          }}
          className="pixel-btn-cream px-3 py-1.5 font-pixel text-[8px] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <HelpCircle className="w-3.5 h-3.5" />
          Guide
        </button>
        <button
          onClick={() => {
            onClose()
            onReplayBoot()
          }}
          className="pixel-btn-orange px-3 py-1.5 font-pixel text-[8px] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Replay Boot
        </button>
      </div>

      <p className="font-retro text-sm text-[#7fc4ee] leading-tight">
        PROTOTYPE NOTICE: All threat markers, shelters, SOS beacons, and DOOM simulations use
        fictional simulated data for hackathon demonstration.
      </p>
    </div>
  </div>
)
