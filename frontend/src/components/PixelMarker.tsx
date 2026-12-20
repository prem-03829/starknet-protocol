import L from 'leaflet'
import { SosSeverity } from '../data/rescue'

export type PixelMarkerType = 'safe_zone' | 'shelter' | 'threat' | 'avengers' | 'sos'

const SVG_TEMPLATES: Record<PixelMarkerType, string> = {
  safe_zone: `
    <svg width="40" height="40" viewBox="0 0 16 16" shape-rendering="crispEdges" class="pixelated">
      <rect x="5" y="1" width="6" height="14" fill="#17234a"/>
      <rect x="3" y="3" width="10" height="10" fill="#17234a"/>
      <rect x="1" y="5" width="14" height="6" fill="#17234a"/>
      <rect x="5" y="2" width="6" height="12" fill="#4caf6a"/>
      <rect x="3" y="4" width="10" height="8" fill="#4caf6a"/>
      <rect x="2" y="5" width="12" height="6" fill="#4caf6a"/>
      <rect x="5" y="4" width="6" height="5" fill="#ffffff"/>
      <rect x="6" y="9" width="4" height="2" fill="#ffffff"/>
      <rect x="7" y="11" width="2" height="1" fill="#ffffff"/>
    </svg>`,
  threat: `
    <svg width="40" height="40" viewBox="0 0 16 16" shape-rendering="crispEdges" class="pixelated">
      <rect x="5" y="1" width="6" height="14" fill="#17234a"/>
      <rect x="3" y="3" width="10" height="10" fill="#17234a"/>
      <rect x="1" y="5" width="14" height="6" fill="#17234a"/>
      <rect x="5" y="2" width="6" height="12" fill="#d33a3a"/>
      <rect x="3" y="4" width="10" height="8" fill="#d33a3a"/>
      <rect x="2" y="5" width="12" height="6" fill="#d33a3a"/>
      <rect x="5" y="4" width="6" height="7" fill="#ffe3b0"/>
      <rect x="6" y="6" width="1" height="1" fill="#0b1230"/>
      <rect x="9" y="6" width="1" height="1" fill="#0b1230"/>
      <rect x="6" y="9" width="4" height="1" fill="#0b1230"/>
    </svg>`,
  avengers: `
    <svg width="40" height="40" viewBox="0 0 16 16" shape-rendering="crispEdges" class="pixelated">
      <rect x="5" y="1" width="6" height="14" fill="#17234a"/>
      <rect x="3" y="3" width="10" height="10" fill="#17234a"/>
      <rect x="1" y="5" width="14" height="6" fill="#17234a"/>
      <rect x="5" y="2" width="6" height="12" fill="#3f8fc4"/>
      <rect x="3" y="4" width="10" height="8" fill="#3f8fc4"/>
      <rect x="2" y="5" width="12" height="6" fill="#3f8fc4"/>
      <rect x="7" y="4" width="2" height="8" fill="#ffffff"/>
      <rect x="4" y="7" width="8" height="2" fill="#ffffff"/>
      <rect x="5" y="5" width="6" height="4" fill="#ffffff"/>
    </svg>`,
  shelter: `
    <svg width="40" height="40" viewBox="0 0 16 16" shape-rendering="crispEdges" class="pixelated">
      <rect x="2" y="6" width="12" height="9" fill="#17234a"/>
      <rect x="4" y="3" width="8" height="3" fill="#17234a"/>
      <rect x="6" y="1" width="4" height="2" fill="#17234a"/>
      <rect x="5" y="4" width="6" height="2" fill="#7fc4ee"/>
      <rect x="3" y="6" width="10" height="8" fill="#3f8fc4"/>
      <rect x="5" y="8" width="2" height="2" fill="#ffe3b0"/>
      <rect x="9" y="8" width="2" height="2" fill="#ffe3b0"/>
      <rect x="7" y="11" width="2" height="3" fill="#ffe3b0"/>
    </svg>`,
  sos: `
    <svg width="40" height="40" viewBox="0 0 16 16" shape-rendering="crispEdges" class="pixelated">
      <rect x="2" y="2" width="12" height="12" fill="#17234a"/>
      <rect x="3" y="3" width="10" height="10" fill="#f08a1c"/>
      <rect x="7" y="4" width="2" height="5" fill="#ffffff"/>
      <rect x="7" y="10" width="2" height="2" fill="#ffffff"/>
    </svg>`,
}

export function createPixelMarkerIcon(
  type: PixelMarkerType,
  selected: boolean,
  bob = false,
  severity?: SosSeverity,
): L.DivIcon {
  const ring = selected
    ? `<svg width="48" height="48" viewBox="0 0 16 16" shape-rendering="crispEdges" class="pixelated" style="position:absolute;top:-4px;left:-4px;pointer-events:none;">
        <rect x="4" y="0" width="8" height="1" fill="#ffffff"/>
        <rect x="4" y="15" width="8" height="1" fill="#ffffff"/>
        <rect x="0" y="4" width="1" height="8" fill="#ffffff"/>
        <rect x="15" y="4" width="1" height="8" fill="#ffffff"/>
        <rect x="2" y="2" width="2" height="1" fill="#ffffff"/>
        <rect x="12" y="2" width="2" height="1" fill="#ffffff"/>
        <rect x="2" y="13" width="2" height="1" fill="#ffffff"/>
        <rect x="12" y="13" width="2" height="1" fill="#ffffff"/>
       </svg>`
    : ''

  return L.divIcon({
    className: 'aegis-div-icon',
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    html: `
      <div class="${bob ? 'animate-pixel-bob' : ''}" style="position:relative;width:40px;height:40px;cursor:pointer;">
        ${ring}
        ${
          type === 'sos' && severity
            ? SVG_TEMPLATES.sos.replace(
                'fill="#f08a1c"',
                `fill="${{
                  CRITICAL: '#d33a3a',
                  HIGH: '#f08a1c',
                  MEDIUM: '#ffe3b0',
                  LOW: '#4caf6a',
                }[severity]}"`,
              )
            : SVG_TEMPLATES[type]
        }
      </div>
    `,
  })
}
