import React from 'react'
import { X } from 'lucide-react'
import { EvaluatedRoute } from '../services/routing'

export interface MarkerRecord {
  id: string
  type: 'safe_zone' | 'shelter' | 'threat' | 'avengers' | 'sos' | 'road' | 'catalog' | 'user_location'
  lat: number
  lng: number
  title: string
  description: string
  status: string
  capacity?: string
  threatLevel?: string
  region?: string
  category?: string
  severity?: string
  createdAt?: string
  assignedTeam?: string
}

interface MarkerPopupProps {
  marker: MarkerRecord
  onClose: () => void
  onAction: (marker: MarkerRecord) => void
  route?: EvaluatedRoute | null
}

const ACTION_LABELS: Record<MarkerRecord['type'], string> = {
  shelter: 'Plan Evacuation',
  safe_zone: 'Plan Evacuation',
  threat: 'View Threat',
  avengers: 'View Avengers Intel',
  sos: 'Request Rescue',
  road: 'Plan Evacuation',
  catalog: 'Plan Evacuation',
  user_location: 'Set Evac Origin',
}

export const MarkerPopup: React.FC<MarkerPopupProps> = ({
  marker,
  onClose,
  onAction,
  route,
}) => {
  const badgeColor =
    marker.type === 'threat'
      ? 'bg-[#d33a3a] text-white'
      : marker.type === 'safe_zone'
        ? 'bg-[#4caf6a] text-white'
        : marker.type === 'sos'
          ? marker.severity === 'CRITICAL'
            ? 'bg-[#d33a3a] text-white'
            : marker.severity === 'HIGH'
              ? 'bg-[#f08a1c] text-[#0b1230]'
              : marker.severity === 'LOW'
                ? 'bg-[#4caf6a] text-white'
                : 'bg-[#ffe3b0] text-[#0b1230]'
          : marker.type === 'user_location'
            ? 'bg-[#00e5ff] text-[#0b1230]'
            : 'bg-[#3f8fc4] text-[#0b1230]'

  return (
    <div className="pixel-box w-[min(320px,calc(100%-1.5rem))] p-3">
      <div className="flex items-start justify-between gap-2 pb-2 border-b-2 border-[#17234a]">
        <div>
          <span className={`inline-block px-1.5 py-0.5 font-pixel text-[7px] uppercase ${badgeColor}`}>
            {marker.type.replace('_', ' ')} &bull; {marker.status}
          </span>
          <h3 className="font-pixel text-[10px] text-[#ffe3b0] mt-1.5 leading-snug">
            {marker.title}
          </h3>
        </div>
        <button
          onClick={onClose}
          className="p-1 bg-[#d33a3a] border-2 border-[#17234a] text-white cursor-pointer shrink-0"
          aria-label="Close popup"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <p className="font-retro text-base text-white leading-tight mt-2">{marker.description}</p>

      {(marker.capacity ||
        marker.threatLevel ||
        marker.region ||
        marker.category ||
        marker.severity ||
        marker.createdAt ||
        marker.assignedTeam ||
        marker.type === 'user_location') && (
        <div className="mt-2 px-2 py-1 bg-[#070c22] border-2 border-[#17234a] font-retro text-sm text-[#7fc4ee] flex flex-wrap gap-x-3">
          {marker.type === 'user_location' && (
            <>
              <span>LAT: {marker.lat.toFixed(5)}</span>
              <span>LNG: {marker.lng.toFixed(5)}</span>
            </>
          )}
          {marker.capacity && <span>CAPACITY: {marker.capacity}</span>}
          {marker.category && <span>CATEGORY: {marker.category}</span>}
          {marker.severity && <span>SEVERITY: {marker.severity}</span>}
          {marker.createdAt && (
            <span>CREATED: {new Date(marker.createdAt).toLocaleString()}</span>
          )}
          {marker.assignedTeam && <span>TEAM: {marker.assignedTeam}</span>}
          {marker.threatLevel && (
            <span>
              {marker.type === 'shelter' ? 'SIMULATED SHELTER THREAT' : 'THREAT'}: {marker.threatLevel}
            </span>
          )}
          {marker.region && <span>REGION: {marker.region}</span>}
        </div>
      )}

      {route && (
        <div className="mt-2 px-2 py-1 bg-[#070c22] border-2 border-[#17234a] font-retro text-sm">
          <p className="text-[#ffe3b0]">
            ROAD ROUTE: {route.distanceKm} KM · {route.durationMin} MIN · {route.status}
          </p>
          <p className="text-[#7fc4ee]">
            THREAT EXPOSURE: {route.exposure} · SIMULATED SAFETY {route.safetyScore}/100
          </p>
          {route.warnings.map((warning) => (
            <p key={warning} className="text-[#f08a1c]">! {warning}</p>
          ))}
        </div>
      )}

      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        <button
          onClick={() => onAction(marker)}
          className="pixel-btn-cream px-2.5 py-1.5 font-pixel text-[8px] uppercase cursor-pointer"
        >
          {ACTION_LABELS[marker.type]}
        </button>

      </div>
    </div>
  )
}
