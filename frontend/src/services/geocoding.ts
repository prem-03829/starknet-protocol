import { CatalogLocation, LocationCategory } from '../data/panvel'

const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search'
const MIN_INTERVAL_MS = 1100

const queryCache = new Map<string, CatalogLocation[]>()
let lastRequestAt = 0

interface NominatimItem {
  place_id: number
  lat: string
  lon: string
  display_name: string
  type?: string
  class?: string
}

function inferCategory(item: NominatimItem): LocationCategory {
  const cls = (item.class || '').toLowerCase()
  const tp = (item.type || '').toLowerCase()
  if (tp.includes('hospital') || tp.includes('clinic')) return 'HOSPITALS'
  if (tp.includes('college') || tp.includes('university') || tp.includes('school')) return 'EDUCATION'
  if (cls === 'railway' || tp.includes('station') || tp.includes('bus')) return 'TRANSPORT'
  if (tp.includes('police') || tp.includes('fire')) return 'EMERGENCY SERVICES'
  return 'LANDMARKS'
}

/**
 * Searches local catalog immediately with partial name, landmark, and locality matching.
 */
export function searchLocalCatalog(
  query: string,
  catalog: CatalogLocation[],
  categoryFilter?: LocationCategory | 'ALL',
): CatalogLocation[] {
  const q = query.trim().toLowerCase()
  return catalog.filter((loc) => {
    if (categoryFilter && categoryFilter !== 'ALL' && loc.category !== categoryFilter) {
      return false
    }
    if (!q) return true
    return (
      loc.name.toLowerCase().includes(q) ||
      loc.locality.toLowerCase().includes(q) ||
      loc.address.toLowerCase().includes(q) ||
      loc.keywords.some((k) => k.includes(q))
    )
  })
}

/**
 * Throttled & cached OpenStreetMap Nominatim search.
 * Never fires on every keystroke; respects >= 1.1s spacing and deduplicates results.
 */
export async function searchNominatimLocations(
  query: string,
  signal?: AbortSignal,
): Promise<CatalogLocation[]> {
  const key = query.trim().toLowerCase()
  if (key.length < 3) return []

  const cached = queryCache.get(key)
  if (cached) return cached

  const now = Date.now()
  const waitMs = Math.max(0, MIN_INTERVAL_MS - (now - lastRequestAt))
  if (waitMs > 0) {
    await new Promise<void>((resolve, reject) => {
      const t = window.setTimeout(resolve, waitMs)
      signal?.addEventListener(
        'abort',
        () => {
          window.clearTimeout(t)
          reject(new DOMException('Aborted', 'AbortError'))
        },
        { once: true },
      )
    })
  }

  lastRequestAt = Date.now()
  const url = `${NOMINATIM_URL}?format=json&limit=5&q=${encodeURIComponent(query.trim())}`
  const res = await fetch(url, {
    signal,
    headers: { Accept: 'application/json' },
  })
  if (!res.ok) return []

  const raw = (await res.json()) as NominatimItem[]
  const seen = new Set<string>()
  const results: CatalogLocation[] = []

  for (const item of raw) {
    const lat = Number(item.lat)
    const lng = Number(item.lon)
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue
    const dedupKey = `${lat.toFixed(4)},${lng.toFixed(4)}`
    if (seen.has(dedupKey)) continue
    seen.add(dedupKey)

    const parts = item.display_name.split(',').map((s) => s.trim())
    results.push({
      id: `osm-${item.place_id}`,
      name: parts[0] || item.display_name,
      locality: parts.slice(1, 3).join(', ') || 'OpenStreetMap Result',
      category: inferCategory(item),
      lat,
      lng,
      isSimulated: false,
      address: item.display_name,
      keywords: [],
    })
  }

  queryCache.set(key, results)
  return results
}

export function deduplicateLocations(items: CatalogLocation[]): CatalogLocation[] {
  const seen = new Set<string>()
  const out: CatalogLocation[] = []
  for (const item of items) {
    const key = `${item.name.toLowerCase()}@${item.lat.toFixed(3)},${item.lng.toFixed(3)}`
    if (seen.has(key)) continue
    seen.add(key)
    out.push(item)
  }
  return out
}
