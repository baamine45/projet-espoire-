import { create } from "zustand";
import { stores as storesApi } from "./api";
import { mockStores } from "./mock-data";
import type { Store } from "./types";

const DEFAULT_HOURS: Record<string, { open: string; close: string }> = {
  monday: { open: "07:00", close: "21:00" }, tuesday: { open: "07:00", close: "21:00" },
  wednesday: { open: "07:00", close: "21:00" }, thursday: { open: "07:00", close: "21:00" },
  friday: { open: "07:00", close: "21:00" }, saturday: { open: "08:00", close: "20:00" },
  sunday: { open: "09:00", close: "18:00" },
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function enrichStore(apiStore: Record<string, any>): Store {
  const mock = mockStores.find((m) => m.email === apiStore.email);
  return {
    id: apiStore.id as string,
    name: apiStore.name as string,
    description: (apiStore.description ?? "") as string,
    address: (apiStore.address ?? "") as string,
    latitude: (apiStore.latitude ?? 14.7) as number,
    longitude: (apiStore.longitude ?? -17.4) as number,
    phone: (apiStore.phone ?? "") as string,
    email: (apiStore.email ?? "") as string,
    status: (apiStore.status ?? "active") as Store["status"],
    deliveryRadius: (apiStore.deliveryRadius ?? 5) as number,
    deliveryFee: (apiStore.deliveryFee ?? 500) as number,
    minOrderAmount: (apiStore.minOrderAmount ?? 2000) as number,
    adminId: mock?.adminId ?? "",
    operatingHours: mock?.operatingHours ?? DEFAULT_HOURS,
    rating: (apiStore.rating ?? mock?.rating ?? 4.5) as number,
    reviewCount: (apiStore.reviewCount ?? mock?.reviewCount ?? 0) as number,
    deliveryTime: mock?.deliveryTime ?? "20-30 min",
    isOpen: mock?.isOpen ?? true,
    createdAt: (apiStore.createdAt ?? "") as string,
    topCategories: mock?.topCategories,
  };
}

interface StoresState {
  stores: Store[];
  loaded: boolean;
  load: () => Promise<void>;
}

export const useStoresStore = create<StoresState>()((set, get) => ({
  stores: [],
  loaded: false,

  load: async () => {
    if (get().loaded) return;
    try {
      const data = await storesApi.list();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      set({ stores: (data as Record<string, any>[]).map(enrichStore), loaded: true });
    } catch {
      set({ stores: mockStores, loaded: true });
    }
  },
}));
