export interface PlaceSuggestion {
  placeId: string; // Format: "OSM:N12345" | "OSM:W12345" | "OSM:R12345"
  mainText: string;
  secondaryText: string;
  fullText: string;
  latitude: number;
  longitude: number;
}

export interface RouteValidationResult {
  eligible: boolean;
  placeId: string;
  formattedAddress: string;
  latitude: number;
  longitude: number;
  originLatitude: number;
  originLongitude: number;
  routeCoordinates: [number, number][]; // [lat, lng][] for Leaflet polyline
  distanceMeters: number;
  distanceKm: number;
  durationText?: string;
  maxAllowedKm: number;
  reason?: string;
}

// Exact coordinates of 58 Đ. Đồng Nai, Cư xá Bắc Hải, Hòa Hưng, Hồ Chí Minh 700000, Việt Nam
export const DEFAULT_SWEET_STORE_ORIGIN = {
  address: '58 Đ. Đồng Nai, Cư xá Bắc Hải, Hòa Hưng, Hồ Chí Minh 700000, Việt Nam',
  latitude: 10.77996,
  longitude: 106.66206,
};

const OSM_USER_AGENT = 'SweetPatisserieSaigon/1.0 (https://sweetpatisserie.vn; contact@sweetpatisserie.vn)';

// Simple in-memory caches to be polite to public OpenStreetMap / Nominatim servers
const autocompleteCache = new Map<string, { expiresAt: number; data: PlaceSuggestion[] }>();
const storeOriginGeocodeCache = new Map<string, { latitude: number; longitude: number }>();

function mapOsmTypePrefix(osmType?: string): 'N' | 'W' | 'R' | null {
  if (!osmType) return null;
  const upper = osmType.trim().toUpperCase();
  if (upper === 'NODE' || upper === 'N') return 'N';
  if (upper === 'WAY' || upper === 'W') return 'W';
  if (upper === 'RELATION' || upper === 'R') return 'R';
  return null;
}

function splitDisplayName(displayName: string): { mainText: string; secondaryText: string } {
  const parts = displayName
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length <= 1) {
    return { mainText: displayName, secondaryText: 'Việt Nam' };
  }
  if (parts.length === 2) {
    return { mainText: parts[0], secondaryText: parts[1] };
  }
  return {
    mainText: `${parts[0]}, ${parts[1]}`,
    secondaryText: parts.slice(2).join(', '),
  };
}

/**
 * Searches Vietnam addresses via OpenStreetMap Nominatim (`countrycodes=vn`),
 * with automatic fallback to Komoot Photon (biased to HCMC & filtered to VN).
 * 100% Free, Zero API Key required.
 */
export async function searchVietnamAddressesOSM(
  input: string
): Promise<{ suggestions: PlaceSuggestion[]; error?: string }> {
  const trimmed = input.trim();
  if (trimmed.length < 2) {
    return { suggestions: [] };
  }

  const cacheKey = trimmed.toLowerCase();
  const cached = autocompleteCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return { suggestions: cached.data };
  }

  // Primary: OpenStreetMap Nominatim restricted to Vietnam ("vn")
  try {
    const url = new URL('https://nominatim.openstreetmap.org/search');
    url.searchParams.set('format', 'jsonv2');
    url.searchParams.set('q', trimmed);
    url.searchParams.set('countrycodes', 'vn');
    url.searchParams.set('addressdetails', '1');
    url.searchParams.set('limit', '6');
    url.searchParams.set('accept-language', 'vi');
    // Bias viewbox around Ho Chi Minh City & neighboring provinces without excluding rest of VN
    url.searchParams.set('viewbox', '106.35,11.16,107.05,10.35');
    url.searchParams.set('bounded', '0');

    const res = await fetch(url.toString(), {
      headers: {
        'User-Agent': OSM_USER_AGENT,
        Accept: 'application/json',
      },
      cache: 'no-store',
    });

    if (res.ok) {
      const items = (await res.json()) as {
        osm_type?: string;
        osm_id?: number;
        lat?: string;
        lon?: string;
        display_name?: string;
      }[];

      const suggestions: PlaceSuggestion[] = [];
      for (const item of items) {
        const prefix = mapOsmTypePrefix(item.osm_type);
        const lat = Number(item.lat);
        const lng = Number(item.lon);
        if (!prefix || !item.osm_id || !Number.isFinite(lat) || !Number.isFinite(lng) || !item.display_name) {
          continue;
        }
        const { mainText, secondaryText } = splitDisplayName(item.display_name);
        suggestions.push({
          placeId: `OSM:${prefix}${item.osm_id}`,
          mainText,
          secondaryText,
          fullText: item.display_name,
          latitude: lat,
          longitude: lng,
        });
      }

      autocompleteCache.set(cacheKey, {
        expiresAt: Date.now() + 10 * 60 * 1000,
        data: suggestions,
      });
      return { suggestions };
    }
  } catch {
    // Proceed to Photon fallback
  }

  // Fallback: Komoot Photon OpenStreetMap Search biased to HCMC, filtered strictly to Vietnam ("VN")
  try {
    const photonUrl = new URL('https://photon.komoot.io/api/');
    photonUrl.searchParams.set('q', trimmed);
    photonUrl.searchParams.set('lat', String(DEFAULT_SWEET_STORE_ORIGIN.latitude));
    photonUrl.searchParams.set('lon', String(DEFAULT_SWEET_STORE_ORIGIN.longitude));
    photonUrl.searchParams.set('limit', '10');

    const pRes = await fetch(photonUrl.toString(), {
      headers: { 'User-Agent': OSM_USER_AGENT },
      cache: 'no-store',
    });

    if (pRes.ok) {
      const data = (await pRes.json()) as {
        features?: {
          geometry?: { coordinates?: [number, number] };
          properties?: {
            osm_type?: string;
            osm_id?: number;
            countrycode?: string;
            name?: string;
            housenumber?: string;
            street?: string;
            district?: string;
            city?: string;
            state?: string;
          };
        }[];
      };

      const suggestions: PlaceSuggestion[] = [];
      for (const feat of data.features || []) {
        const props = feat.properties;
        const coords = feat.geometry?.coordinates;
        if (!props || !coords || props.countrycode?.toUpperCase() !== 'VN') continue;
        const prefix = mapOsmTypePrefix(props.osm_type);
        if (!prefix || !props.osm_id) continue;

        const streetLine = [props.housenumber, props.street].filter(Boolean).join(' ');
        const mainText = props.name || streetLine || 'Địa điểm tại Việt Nam';
        const secondaryText = [
          props.name && streetLine ? streetLine : '',
          props.district,
          props.city || props.state,
          'Việt Nam',
        ]
          .filter(Boolean)
          .join(', ');
        const fullText = [mainText, secondaryText].filter(Boolean).join(', ');

        suggestions.push({
          placeId: `OSM:${prefix}${props.osm_id}`,
          mainText,
          secondaryText,
          fullText,
          latitude: coords[1],
          longitude: coords[0],
        });
      }

      const trimmedList = suggestions.slice(0, 6);
      autocompleteCache.set(cacheKey, {
        expiresAt: Date.now() + 10 * 60 * 1000,
        data: trimmedList,
      });
      return { suggestions: trimmedList };
    }
  } catch {
    // Both failed
  }

  return {
    suggestions: [],
    error: 'Không thể tìm địa chỉ lúc này. Bạn vui lòng thử lại sau giây lát nhé.',
  };
}

/**
 * Reverse geocodes a map click `(lat, lng)` in Vietnam into a verified OSM Place ID.
 */
export async function reverseGeocodeVietnamOSM(
  latitude: number,
  longitude: number
): Promise<PlaceSuggestion> {
  const url = new URL('https://nominatim.openstreetmap.org/reverse');
  url.searchParams.set('format', 'jsonv2');
  url.searchParams.set('lat', String(latitude));
  url.searchParams.set('lon', String(longitude));
  url.searchParams.set('addressdetails', '1');
  url.searchParams.set('accept-language', 'vi');

  const res = await fetch(url.toString(), {
    headers: { 'User-Agent': OSM_USER_AGENT },
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new Error('Không thể xác định địa chỉ tại vị trí đã chọn trên bản đồ.');
  }

  const data = (await res.json()) as {
    osm_type?: string;
    osm_id?: number;
    lat?: string;
    lon?: string;
    display_name?: string;
    address?: { country_code?: string };
  };

  if (data.address?.country_code && data.address.country_code.toLowerCase() !== 'vn') {
    throw new Error('SWEET chỉ hỗ trợ giao bánh trong lãnh thổ Việt Nam.');
  }

  const prefix = mapOsmTypePrefix(data.osm_type);
  if (!prefix || !data.osm_id || !data.display_name) {
    throw new Error('Không tìm thấy địa chỉ đường bộ hợp lệ tại điểm ghim này.');
  }

  const { mainText, secondaryText } = splitDisplayName(data.display_name);
  return {
    placeId: `OSM:${prefix}${data.osm_id}`,
    mainText,
    secondaryText,
    fullText: data.display_name,
    latitude: Number(data.lat) || latitude,
    longitude: Number(data.lon) || longitude,
  };
}

async function resolveStoreOriginCoords(
  storeAddress: string
): Promise<{ latitude: number; longitude: number }> {
  const normalized = storeAddress.trim();
  if (
    !normalized ||
    normalized.toLowerCase().includes('58 đồng nai') ||
    normalized.toLowerCase().includes('58 đ. đồng nai') ||
    normalized.toLowerCase().includes('58 dong nai')
  ) {
    return {
      latitude: DEFAULT_SWEET_STORE_ORIGIN.latitude,
      longitude: DEFAULT_SWEET_STORE_ORIGIN.longitude,
    };
  }

  const cached = storeOriginGeocodeCache.get(normalized);
  if (cached) return cached;

  try {
    const res = await searchVietnamAddressesOSM(normalized);
    if (res.suggestions[0]) {
      const coords = {
        latitude: res.suggestions[0].latitude,
        longitude: res.suggestions[0].longitude,
      };
      storeOriginGeocodeCache.set(normalized, coords);
      return coords;
    }
  } catch {
    // Fallback to default Q.10 store origin
  }

  return {
    latitude: DEFAULT_SWEET_STORE_ORIGIN.latitude,
    longitude: DEFAULT_SWEET_STORE_ORIGIN.longitude,
  };
}

/**
 * Verifies the selected OSM Place ID server-side via Nominatim Lookup,
 * then calculates real road driving distance & route polyline via OSRM.
 * Never fabricates or estimates distances.
 */
export async function validateDeliveryRouteOSM({
  placeId,
  storeOriginAddress,
  maxAllowedKm,
}: {
  placeId: string;
  storeOriginAddress: string;
  maxAllowedKm: number;
}): Promise<RouteValidationResult> {
  const cleanedId = placeId.trim().toUpperCase();
  const match = cleanedId.match(/^OSM:([NWR]\d+)$/);
  if (!match) {
    throw new Error('Vui lòng chọn một địa chỉ hợp lệ từ danh sách gợi ý hoặc trên bản đồ.');
  }

  const osmObjectId = match[1];

  // Step 1: Authoritative Server-side Lookup on OpenStreetMap Nominatim
  const lookupUrl = new URL('https://nominatim.openstreetmap.org/lookup');
  lookupUrl.searchParams.set('osm_ids', osmObjectId);
  lookupUrl.searchParams.set('format', 'jsonv2');
  lookupUrl.searchParams.set('addressdetails', '1');
  lookupUrl.searchParams.set('accept-language', 'vi');

  const placeRes = await fetch(lookupUrl.toString(), {
    headers: { 'User-Agent': OSM_USER_AGENT },
    cache: 'no-store',
  });

  if (!placeRes.ok) {
    throw new Error('Không thể xác thực địa chỉ đã chọn. Vui lòng thử lại.');
  }

  const placeRows = (await placeRes.json()) as {
    lat?: string;
    lon?: string;
    display_name?: string;
    address?: { country_code?: string };
  }[];

  const place = placeRows[0];
  if (!place || !place.display_name) {
    throw new Error('Không tìm thấy thông tin địa điểm này trên bản đồ.');
  }

  if (place.address?.country_code && place.address.country_code.toLowerCase() !== 'vn') {
    throw new Error('SWEET chỉ hỗ trợ giao bánh cho địa chỉ nằm tại Việt Nam.');
  }

  const destLat = Number(place.lat);
  const destLng = Number(place.lon);
  if (!Number.isFinite(destLat) || !Number.isFinite(destLng)) {
    throw new Error('Địa chỉ được chọn không có tọa độ định vị hợp lệ.');
  }

  // Step 2: Compute real driving distance & GeoJSON street geometry via OSRM
  const origin = await resolveStoreOriginCoords(storeOriginAddress);
  const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${origin.longitude},${origin.latitude};${destLng},${destLat}?overview=full&geometries=geojson`;

  const routeRes = await fetch(osrmUrl, {
    headers: { 'User-Agent': OSM_USER_AGENT },
    cache: 'no-store',
  });

  if (!routeRes.ok) {
    throw new Error('Chưa thể tính khoảng cách giao hàng lúc này. Bạn vui lòng thử lại nhé.');
  }

  const routeData = (await routeRes.json()) as {
    code?: string;
    routes?: {
      distance?: number; // meters
      duration?: number; // seconds
      geometry?: {
        coordinates?: [number, number][]; // [lng, lat][]
      };
    }[];
  };

  const firstRoute = routeData.routes?.[0];
  const distanceMeters = firstRoute?.distance;

  if (routeData.code !== 'Ok' || typeof distanceMeters !== 'number' || distanceMeters < 0) {
    throw new Error('Không tìm thấy đường đi phù hợp đến địa chỉ này.');
  }

  const roundedMeters = Math.round(distanceMeters);
  const maxAllowedMeters = Math.round(maxAllowedKm * 1000);
  const distanceKm = Number((roundedMeters / 1000).toFixed(2));
  const eligible = roundedMeters <= maxAllowedMeters;

  let durationText: string | undefined;
  if (typeof firstRoute?.duration === 'number' && firstRoute.duration > 0) {
    durationText = `~${Math.max(1, Math.round(firstRoute.duration / 60))} phút di chuyển`;
  }

  const routeCoordinates: [number, number][] = (firstRoute?.geometry?.coordinates || []).map(
    ([lng, lat]) => [lat, lng]
  );

  return {
    eligible,
    placeId: `OSM:${osmObjectId}`,
    formattedAddress: place.display_name,
    latitude: destLat,
    longitude: destLng,
    originLatitude: origin.latitude,
    originLongitude: origin.longitude,
    routeCoordinates,
    distanceMeters: roundedMeters,
    distanceKm,
    durationText,
    maxAllowedKm,
    reason: eligible
      ? `Hợp lệ giao bánh (${distanceKm} km / tối đa ${maxAllowedKm} km).`
      : `Cách tiệm ${distanceKm} km, vượt quá phạm vi giao bánh tối đa ${maxAllowedKm} km.`,
  };
}
