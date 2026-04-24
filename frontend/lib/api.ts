/**
 * Client API centralisé — Samba Market
 * Toutes les communications avec le backend passent par ce fichier.
 */

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";

// ─── Helpers localStorage ─────────────────────────────────────────────────────
function getStoredAuth(): { token: string | null; refreshToken: string | null } {
  if (typeof window === "undefined") return { token: null, refreshToken: null };
  try {
    const raw = localStorage.getItem("samba-auth");
    if (!raw) return { token: null, refreshToken: null };
    const state = (JSON.parse(raw) as { state?: { token?: string; refreshToken?: string } })?.state;
    return {
      token:        state?.token        ?? null,
      refreshToken: state?.refreshToken ?? null,
    };
  } catch {
    return { token: null, refreshToken: null };
  }
}

// Mise à jour du token dans le store Zustand (via localStorage directement pour éviter import circulaire)
function updateStoredTokens(token: string, refreshToken: string) {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem("samba-auth");
    if (!raw) return;
    const parsed = JSON.parse(raw) as { state?: Record<string, unknown> };
    if (parsed.state) {
      parsed.state.token = token;
      parsed.state.refreshToken = refreshToken;
      localStorage.setItem("samba-auth", JSON.stringify(parsed));
    }
  } catch { /* ignore */ }
}

function clearStoredAuth() {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem("samba-auth");
    if (!raw) return;
    const parsed = JSON.parse(raw) as { state?: Record<string, unknown> };
    if (parsed.state) {
      parsed.state.token = null;
      parsed.state.refreshToken = null;
      parsed.state.user = null;
      parsed.state.isAuthenticated = false;
      localStorage.setItem("samba-auth", JSON.stringify(parsed));
    }
  } catch { /* ignore */ }
}

// ─── Erreur session expirée ───────────────────────────────────────────────────
export class SessionExpiredError extends Error {
  constructor() {
    super("SESSION_EXPIRED");
    this.name = "SessionExpiredError";
  }
}

// ─── Requête générique avec refresh automatique ───────────────────────────────
async function request<T>(path: string, init: RequestInit = {}, retry = true): Promise<T> {
  const { token } = getStoredAuth();

  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers as Record<string, string> ?? {}),
    },
  });

  // Tentative de refresh uniquement si un token était envoyé (utilisateur connecté)
  if (res.status === 401 && retry && token) {
    let body: { code?: string; message?: string } = {};
    try { body = await res.clone().json(); } catch { /* ignore */ }

    if (body.code === "TOKEN_EXPIRED") {
      const refreshed = await tryRefresh();
      if (refreshed) {
        return request<T>(path, init, false);
      }
      clearStoredAuth();
      throw new SessionExpiredError();
    }

    // Token invalide ou manquant (ex: demo-token) → forcer reconnexion
    if (
      body.message?.includes("invalide") ||
      body.message?.includes("manquant") ||
      token === "demo-token"
    ) {
      clearStoredAuth();
      throw new SessionExpiredError();
    }
  }

  const json = await res.json();
  if (!res.ok) throw new Error(json.message ?? "Erreur serveur");
  return json as T;
}

// ─── Refresh token ────────────────────────────────────────────────────────────
let refreshPromise: Promise<boolean> | null = null;

async function tryRefresh(): Promise<boolean> {
  // Éviter les appels parallèles multiples
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const { refreshToken } = getStoredAuth();
    if (!refreshToken) return false;

    try {
      const res = await fetch(`${BASE}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });
      if (!res.ok) return false;
      const json = await res.json() as { data: { accessToken: string; refreshToken: string } };
      updateStoredTokens(json.data.accessToken, json.data.refreshToken);
      return true;
    } catch {
      return false;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

// ─── Normalisation MongoDB (_id → id) ─────────────────────────────────────────
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function norm<T>(obj: any): T {
  if (!obj) return obj;
  if (obj._id) { obj.id = obj._id; delete obj._id; }
  return obj as T;
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normArr<T>(arr: any[]): T[] {
  return arr.map((o) => norm<T>(o));
}

// ─── Types de réponse backend ─────────────────────────────────────────────────
interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
}
interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: { page: number; limit: number; total: number; pages: number };
}

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const auth = {
  async login(email: string, password: string) {
    const res = await request<ApiResponse<{ user: Record<string, unknown>; accessToken: string; refreshToken: string }>>(
      "/auth/login",
      { method: "POST", body: JSON.stringify({ email, password }) }
    );
    return {
      user:         norm(res.data.user),
      token:        res.data.accessToken,
      refreshToken: res.data.refreshToken,
    };
  },

  async register(data: {
    firstName: string; lastName: string;
    email: string; phone: string; password: string;
  }) {
    const res = await request<ApiResponse<{ user: Record<string, unknown>; accessToken: string; refreshToken: string }>>(
      "/auth/register",
      { method: "POST", body: JSON.stringify(data) }
    );
    return {
      user:         norm(res.data.user),
      token:        res.data.accessToken,
      refreshToken: res.data.refreshToken,
    };
  },

  async me() {
    const res = await request<ApiResponse<{ user: Record<string, unknown> }>>("/auth/me");
    return norm(res.data.user);
  },

  async verifyIdentity(email: string, phone: string) {
    const res = await request<ApiResponse<{ userId: string }>>(
      "/auth/verify-identity",
      { method: "POST", body: JSON.stringify({ email, phone }) }
    );
    return res.data;
  },

  async resetPassword(email: string, phone: string, newPassword: string) {
    await request("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ email, phone, newPassword }),
    });
  },
};

// ─── Boutiques ────────────────────────────────────────────────────────────────
export const stores = {
  async list(params?: { search?: string; lat?: number; lng?: number; page?: number }) {
    const qs = new URLSearchParams();
    if (params?.search) qs.set("search", params.search);
    if (params?.lat)    qs.set("lat", String(params.lat));
    if (params?.lng)    qs.set("lng", String(params.lng));
    if (params?.page)   qs.set("page", String(params.page));
    const res = await request<PaginatedResponse<Record<string, unknown>>>(
      `/stores?${qs.toString()}`
    );
    return normArr(res.data);
  },

  async get(id: string) {
    const res = await request<ApiResponse<{ store: Record<string, unknown> }>>(`/stores/${id}`);
    return norm(res.data.store);
  },
};

// ─── Catégories ───────────────────────────────────────────────────────────────
export const categories = {
  async list(storeId: string) {
    const res = await request<ApiResponse<{ categories: Record<string, unknown>[] }>>(
      `/stores/${storeId}/categories`
    );
    return normArr(res.data.categories ?? []);
  },
};

// ─── Produits ─────────────────────────────────────────────────────────────────
export const products = {
  async list(storeId: string, params?: { categoryId?: string; search?: string; page?: number }) {
    const qs = new URLSearchParams();
    if (params?.categoryId) qs.set("categoryId", params.categoryId);
    if (params?.search)     qs.set("search", params.search);
    if (params?.page)       qs.set("page", String(params.page));
    const res = await request<PaginatedResponse<Record<string, unknown>>>(
      `/stores/${storeId}/products?${qs.toString()}`
    );
    return normArr(res.data);
  },

  async get(storeId: string, productId: string) {
    const res = await request<ApiResponse<{ product: Record<string, unknown> }>>(
      `/stores/${storeId}/products/${productId}`
    );
    return norm(res.data.product);
  },

  async uploadImage(storeId: string, file: File): Promise<string> {
    const { token } = getStoredAuth();
    const formData = new FormData();
    formData.append("image", file);
    const res = await fetch(`${BASE}/stores/${storeId}/products/upload-image`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    const json = await res.json() as ApiResponse<{ url: string }>;
    if (!res.ok) throw new Error(json.message ?? "Erreur upload");
    return json.data.url;
  },
};

// ─── Commandes ────────────────────────────────────────────────────────────────
export const orders = {
  async create(payload: {
    storeId: string;
    items: { productId: string; quantity: number }[];
    paymentMethod: string;
    deliveryAddress: string;
    deliveryPhone: string;
    notes?: string;
  }) {
    const res = await request<ApiResponse<{ order: Record<string, unknown> }>>(
      "/orders",
      { method: "POST", body: JSON.stringify(payload) }
    );
    return norm(res.data.order);
  },

  async list(params?: { status?: string; page?: number }) {
    const qs = new URLSearchParams();
    if (params?.status) qs.set("orderStatus", params.status);
    if (params?.page)   qs.set("page", String(params.page));
    const res = await request<PaginatedResponse<Record<string, unknown>>>(
      `/orders/my?${qs.toString()}`
    );
    return normArr(res.data);
  },

  async get(id: string) {
    const res = await request<ApiResponse<{ order: Record<string, unknown> }>>(`/orders/${id}`);
    return norm(res.data.order);
  },

  async getStoreOrders(storeId: string, params?: { status?: string; page?: number }) {
    const qs = new URLSearchParams();
    if (params?.status) qs.set("status", params.status);
    if (params?.page)   qs.set("page", String(params.page));
    const res = await request<PaginatedResponse<Record<string, unknown>>>(
      `/orders/store/${storeId}?${qs.toString()}`
    );
    return normArr(res.data);
  },

  async updateStatus(orderId: string, status: string, note?: string) {
    const res = await request<ApiResponse<{ order: Record<string, unknown> }>>(
      `/orders/${orderId}/status`,
      { method: "PATCH", body: JSON.stringify({ status, ...(note ? { note } : {}) }) }
    );
    return norm(res.data.order);
  },

  async confirmPayment(orderId: string, paymentReference: string) {
    const res = await request<ApiResponse<{ order: Record<string, unknown> }>>(
      `/orders/${orderId}/payment`,
      { method: "PATCH", body: JSON.stringify({ paymentReference, paymentStatus: "paid" }) }
    );
    return norm(res.data.order);
  },
};

// ─── Paiements ────────────────────────────────────────────────────────────────
export const payments = {
  async initiateOrangeMoney(orderId: string, phone?: string) {
    const res = await request<ApiResponse<{ paymentUrl: string; reference: string }>>(
      "/payments/orange-money/initiate",
      { method: "POST", body: JSON.stringify({ orderId, phone }) }
    );
    return res.data;
  },

  async initiateWave(orderId: string) {
    const res = await request<ApiResponse<{ checkoutUrl: string; waveClientId: string }>>(
      "/payments/wave/initiate",
      { method: "POST", body: JSON.stringify({ orderId }) }
    );
    return res.data;
  },
};

// ─── Profil utilisateur ───────────────────────────────────────────────────────
export const users = {
  async getProfile() {
    const res = await request<ApiResponse<{ user: Record<string, unknown> }>>("/users/profile");
    return norm(res.data.user);
  },

  async updateProfile(data: Record<string, unknown>) {
    const res = await request<ApiResponse<{ user: Record<string, unknown> }>>(
      "/users/profile",
      { method: "PUT", body: JSON.stringify(data) }
    );
    return norm(res.data.user);
  },

  async changePassword(currentPassword: string, newPassword: string) {
    await request("/users/password", {
      method: "PUT",
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },
};

// ─── Export groupé (optionnel) ────────────────────────────────────────────────
const api = { auth, stores, categories, products, orders, payments, users };
export default api;
