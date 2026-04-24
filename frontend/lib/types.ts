// ─── Utilisateurs ────────────────────────────────────────────────────────────
export type UserRole = "customer" | "store_admin" | "super_admin";

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  role: UserRole;
  storeId?: string;
  isActive: boolean;
  createdAt: string;
}

// ─── Magasins ─────────────────────────────────────────────────────────────────
export type StoreStatus = "active" | "inactive" | "suspended";

export interface OperatingHours {
  open: string;
  close: string;
}

export interface Store {
  id: string;
  name: string;
  description: string;
  address: string;
  latitude: number;
  longitude: number;
  phone: string;
  email: string;
  logo?: string;
  coverImage?: string;
  adminId: string;
  status: StoreStatus;
  operatingHours: Record<string, OperatingHours>;
  deliveryRadius: number;
  deliveryFee: number;
  minOrderAmount: number;
  rating: number;
  reviewCount: number;
  deliveryTime: string; // ex: "15-25 min"
  isOpen: boolean;
  createdAt: string;
  /** Catégories phares affichées sur la carte boutique */
  topCategories?: { emoji: string; name: string }[];
  /** Distance calculée côté client (km) */
  distance?: number;
}

// ─── Catégories ───────────────────────────────────────────────────────────────
export interface Category {
  id: string;
  storeId: string;
  name: string;
  description?: string;
  icon?: string;
  emoji?: string;
  displayOrder: number;
  isActive: boolean;
}

// ─── Produits ─────────────────────────────────────────────────────────────────
export interface Product {
  id: string;
  storeId: string;
  categoryId: string;
  categoryName?: string;
  name: string;
  description?: string;
  price: number;
  discountPrice?: number;
  images: string[];
  stock: number;
  sku?: string;
  unit: string; // kg, litre, pièce…
  isActive: boolean;
  rating: number;
  reviewCount: number;
  createdAt: string;
}

// ─── Panier ───────────────────────────────────────────────────────────────────
export interface CartItem {
  productId: string;
  storeId: string;
  storeName: string;
  storePhone?: string;
  name: string;
  price: number;
  discountPrice?: number;
  image?: string;
  unit: string;
  quantity: number;
}

export interface CartStore {
  [storeId: string]: {
    storeName: string;
    storePhone?: string;
    deliveryFee: number;
    items: CartItem[];
  };
}

// ─── Commandes ────────────────────────────────────────────────────────────────
export type PaymentMethod = "orange_money" | "wave" | "cod";
export type PaymentStatus = "pending" | "completed" | "failed";
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  subtotal: number;
  unit: string;
}

export interface Order {
  id: string;
  storeId: string;
  storeName: string;
  customerId: string;
  orderNumber: string;
  items: OrderItem[];
  deliveryAddress: string;
  latitude?: number;
  longitude?: number;
  totalAmount: number;
  deliveryFee: number;
  discount: number;
  finalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  estimatedDeliveryTime?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}
