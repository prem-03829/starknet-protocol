import React, { useState } from 'react'
import { ImagePlus } from 'lucide-react'
import { AssetSpec } from '../data/assets'

interface AssetSlotProps {
  asset: AssetSpec
  className?: string
  compact?: boolean
}

/**
 * Renders a local image when available. Otherwise, identifies the absent image
 * explicitly and displays its expected local path and aspect ratio.
 */
export const AssetSlot: React.FC<AssetSlotProps> = ({
  asset,
  className = '',
  compact = false,
}) => {
  const [errored, setErrored] = useState(false)
  const shouldShowImage = asset.available && !errored

  if (shouldShowImage) {
    return (
      <img
        src={asset.src}
        alt={asset.label}
        onError={() => setErrored(true)}
        loading="lazy"
        className={`w-full h-full object-cover object-top ${className}`}
      />
    )
  }

  if (compact) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#07111e] border border-dashed border-white/20 text-center p-1 select-none ${className}`}
        role="img"
        aria-label={`Portrait unavailable for ${asset.label}`}
        title={`Authorized image not included: ${asset.filename} (${asset.dimensions})`}
      >
        <ImagePlus className="w-3.5 h-3.5 text-slate-400 mb-0.5" />
        <span className="font-mono-tech text-[7px] leading-tight text-slate-400 uppercase">
          Portrait Unavailable
        </span>
      </div>
    )
  }

  return (
    <div
      className={`flex flex-col items-center justify-center bg-[#060e19] border border-dashed border-[var(--border-hud)] text-center p-4 select-none ${className}`}
      role="img"
      aria-label={`Portrait unavailable for ${asset.label}`}
      title={`Authorized image not included: ${asset.filename} (${asset.dimensions})`}
    >
      <div className="w-9 h-9 rounded-sm border border-white/15 bg-white/[0.04] flex items-center justify-center mb-2">
        <ImagePlus className="w-4 h-4 text-[var(--accent)]" />
      </div>
      <p className="font-display text-[10px] tracking-[0.18em] uppercase text-slate-200">
        {asset.label}
      </p>
      <p className="font-mono-tech text-[9.5px] text-[var(--accent)] mt-1 break-all">
        {asset.filename}
      </p>
      <p className="font-mono-tech text-[8.5px] text-slate-400 mt-1">
        {asset.dimensions} &bull; {asset.aspectRatio}
      </p>
      <p className="text-[10px] text-slate-500 mt-1.5 max-w-[240px] leading-snug">
        No authorized portrait is bundled. Add a locally licensed image, then set{' '}
        <code className="text-slate-300">available: true</code> in{' '}
        <code className="text-slate-300">src/data/assets.ts</code>.
      </p>
    </div>
  )
}
