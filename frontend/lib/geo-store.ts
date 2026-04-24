import { create } from "zustand";
import { persist } from "zustand/middleware";

interface GeoState {
  lat: number | null;
  lng: number | null;
  label: string | null;          // ex : "Keur Massar, Dakar"
  loading: boolean;
  error: string | null;
  setPosition: (lat: number, lng: number, label?: string) => void;
  setLoading: (v: boolean) => void;
  setError: (msg: string) => void;
  clear: () => void;
}

export const useGeoStore = create<GeoState>()(
  persist(
    (set) => ({
      lat: null,
      lng: null,
      label: null,
      loading: false,
      error: null,

      setPosition: (lat, lng, label) => set({ lat, lng, label: label ?? null, error: null, loading: false }),
      setLoading:  (v) => set({ loading: v }),
      setError:    (msg) => set({ error: msg, loading: false }),
      clear:       () => set({ lat: null, lng: null, label: null, error: null }),
    }),
    {
      name: "samba-geo",
      // Persiste uniquement la position, pas l'état loading/error
      partialize: (s) => ({ lat: s.lat, lng: s.lng, label: s.label }),
    }
  )
);

// ─── Haversine (distance en km) ───────────────────────────────────────────────
export function haversine(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R    = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function fmtDistance(km: number): string {
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;
}

// ─── Reverse geocoding via Nominatim (OpenStreetMap, sans clé API) ────────────
export async function reverseGeocode(lat: number, lng: number): Promise<string> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=fr`;
    const res  = await fetch(url, { headers: { "User-Agent": "SambaMarket/1.0" } });
    const data = await res.json() as {
      address?: {
        suburb?: string; neighbourhood?: string; quarter?: string;
        city_district?: string; city?: string; town?: string;
      };
    };
    const a = data.address ?? {};
    const quartier = a.suburb ?? a.neighbourhood ?? a.quarter ?? a.city_district ?? "";
    const ville    = a.city ?? a.town ?? "Dakar";
    return quartier ? `${quartier}, ${ville}` : ville;
  } catch {
    return "";
  }
}

// ─── Hook utilitaire pour déclencher la géolocalisation ──────────────────────
export function requestGeolocation(
  onSuccess: (lat: number, lng: number, label: string) => void,
  onError:   (msg: string) => void,
  onLoading: (v: boolean) => void,
) {
  if (!navigator?.geolocation) {
    onError("La géolocalisation n'est pas disponible sur ce navigateur.");
    return;
  }
  onLoading(true);
  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      const { latitude: lat, longitude: lng } = pos.coords;
      const label = await reverseGeocode(lat, lng);
      onSuccess(lat, lng, label);
      onLoading(false);
    },
    (err) => {
      const msgs: Record<number, string> = {
        1: "Permission refusée. Autorisez la localisation dans votre navigateur.",
        2: "Position introuvable. Vérifiez votre GPS.",
        3: "Délai dépassé. Réessayez.",
      };
      onError(msgs[err.code] ?? "Erreur de géolocalisation.");
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
}
