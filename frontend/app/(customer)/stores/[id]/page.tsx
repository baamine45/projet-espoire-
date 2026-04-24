"use client";

import { use, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  MapPin, Clock, Star, Phone, ChevronLeft,
  ShoppingCart, Search, CheckCircle, Loader2,
} from "lucide-react";
import { stores as storesApi, categories as categoriesApi, products as productsApi } from "@/lib/api";
import { mockStores } from "@/lib/mock-data";
import ProductCard from "@/components/store/ProductCard";
import { useCartStore } from "@/lib/cart-store";
import { useGeoStore, haversine, fmtDistance } from "@/lib/geo-store";
import type { Store, Category, Product } from "@/lib/types";

const DEFAULT_HOURS: Record<string, { open: string; close: string }> = {
  monday: { open: "07:00", close: "21:00" }, tuesday: { open: "07:00", close: "21:00" },
  wednesday: { open: "07:00", close: "21:00" }, thursday: { open: "07:00", close: "21:00" },
  friday: { open: "07:00", close: "21:00" }, saturday: { open: "08:00", close: "20:00" },
  sunday: { open: "09:00", close: "18:00" },
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toStore(apiStore: Record<string, any>, mockRef?: Store): Store {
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
    adminId: mockRef?.adminId ?? "",
    operatingHours: mockRef?.operatingHours ?? DEFAULT_HOURS,
    rating: (apiStore.rating ?? mockRef?.rating ?? 4.5) as number,
    reviewCount: (apiStore.reviewCount ?? mockRef?.reviewCount ?? 0) as number,
    deliveryTime: mockRef?.deliveryTime ?? "20-30 min",
    isOpen: mockRef?.isOpen ?? true,
    createdAt: (apiStore.createdAt ?? "") as string,
    topCategories: mockRef?.topCategories,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toCategory(c: Record<string, any>): Category {
  return {
    id: c.id as string,
    storeId: c.storeId as string,
    name: c.name as string,
    emoji: (c.emoji ?? "") as string,
    displayOrder: (c.displayOrder ?? 0) as number,
    isActive: (c.isActive ?? true) as boolean,
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toProduct(p: Record<string, any>, storeId: string): Product {
  const cat = typeof p.categoryId === "object" && p.categoryId !== null ? p.categoryId : null;
  const categoryId   = cat ? (cat._id ?? cat.id ?? "") as string : (p.categoryId ?? "") as string;
  const categoryName = cat ? (cat.name ?? "") as string : (p.categoryName ?? "") as string;
  return {
    id: p.id as string,
    storeId,
    categoryId,
    categoryName,
    name: p.name as string,
    description: (p.description ?? "") as string,
    price: (p.price ?? 0) as number,
    discountPrice: p.discountPrice as number | undefined,
    images: (p.images ?? []) as string[],
    stock: (p.stock ?? 0) as number,
    unit: (p.unit ?? "pièce") as string,
    isActive: (p.isActive ?? true) as boolean,
    rating: (p.rating ?? 4.5) as number,
    reviewCount: (p.reviewCount ?? 0) as number,
    createdAt: (p.createdAt ?? "") as string,
  };
}

export default function StorePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const searchParams = useSearchParams();

  const [store, setStore]         = useState<Store | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts]   = useState<Product[]>([]);
  const [loading, setLoading]     = useState(true);
  const [activeCategory, setActiveCategory] = useState(searchParams.get("cat") ?? "all");
  const [search, setSearch]       = useState("");

  useEffect(() => {
    const cat = searchParams.get("cat");
    if (cat) setActiveCategory(cat);
  }, [searchParams]);

  const cartCount = useCartStore((s) => s.getStoreItemCount(id));
  const cartTotal = useCartStore((s) => s.getStoreTotal(id));
  const { lat, lng } = useGeoStore();

  // Chargement de la boutique
  useEffect(() => {
    setLoading(true);

    const loadStore = storesApi.get(id)
      .then((data) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const mock = mockStores.find((m) => m.email === (data as Record<string, any>).email);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setStore(toStore(data as Record<string, any>, mock));
      })
      .catch(() => {
        const mock = mockStores.find((s) => s.id === id) ?? null;
        setStore(mock);
      });

    const loadCats = categoriesApi.list(id)
      .then((data) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setCategories((data as Record<string, any>[]).map(toCategory));
      })
      .catch(() => {
        setCategories([]);
      });

    const loadProds = productsApi.list(id)
      .then((data) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setProducts((data as Record<string, any>[]).map((p) => toProduct(p, id)));
      })
      .catch(() => {
        setProducts([]);
      });

    Promise.all([loadStore, loadCats, loadProds]).finally(() => setLoading(false));
  }, [id]);

  const distance = lat !== null && lng !== null && store
    ? haversine(lat, lng, store.latitude, store.longitude)
    : null;

  const filteredProducts = products.filter((p) => {
    if (activeCategory !== "all" && p.categoryId !== activeCategory) return false;
    const q = search.toLowerCase();
    if (q && !p.name.toLowerCase().includes(q) && !p.categoryName?.toLowerCase().includes(q)) return false;
    return true;
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <Loader2 size={32} className="animate-spin text-[#1a5c38]" />
      </div>
    );
  }

  if (!store) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
        <p className="text-6xl mb-4">🏪</p>
        <h2 className="text-2xl font-bold text-gray-800">Boutique introuvable</h2>
        <Link href="/stores" className="mt-4 btn-primary">
          Voir toutes les boutiques
        </Link>
      </div>
    );
  }

  const days: Record<string, string> = {
    monday: "Lundi", tuesday: "Mardi", wednesday: "Mercredi",
    thursday: "Jeudi", friday: "Vendredi", saturday: "Samedi", sunday: "Dimanche",
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link href="/stores" className="flex items-center gap-1 hover:text-[#1a5c38] transition-colors">
          <ChevronLeft size={14} /> Boutiques
        </Link>
        <span>/</span>
        <span className="text-gray-800 font-medium truncate">{store.name}</span>
      </div>

      {/* Header boutique */}
      <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm mb-6">
        {/* Bannière avec logo */}
        <div className="h-44 relative overflow-hidden bg-white">
          <Image
            src="/store-logo.jpeg"
            alt={store.name}
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 bg-black/40 z-10" />
          <div className="relative z-20 flex items-center gap-5 px-6 h-full">
            <div className="text-white">
              <h1 className="text-2xl font-black leading-tight">{store.name}</h1>
              <p className="text-white/80 text-sm mt-1">{store.address}</p>
            </div>
          </div>
        </div>

        <div className="p-5 flex flex-wrap gap-4 items-center justify-between">
          <div className="flex flex-wrap gap-4 text-sm">
            <span className="flex items-center gap-1.5 text-yellow-500 font-bold">
              <Star size={15} className="fill-yellow-400" />
              {store.rating} · <span className="text-gray-400 font-normal">{store.reviewCount} avis</span>
            </span>
            <span className="flex items-center gap-1.5 text-gray-600">
              <Clock size={14} className="text-[#1a5c38]" /> {store.deliveryTime}
            </span>
            <span className="flex items-center gap-1.5 text-gray-600">
              <MapPin size={14} className="text-[#1a5c38]" />
              Livraison {store.deliveryFee.toLocaleString()} FCFA
            </span>
            {distance !== null && (
              <span className="flex items-center gap-1.5 font-semibold text-[#1a5c38] bg-[#1a5c38]/10 px-2.5 py-0.5 rounded-full text-xs">
                <MapPin size={12} className="fill-[#1a5c38]/20" />
                À {fmtDistance(distance)} de vous
              </span>
            )}
            <span className="flex items-center gap-1.5 text-gray-600">
              <Phone size={14} className="text-[#1a5c38]" /> {store.phone}
            </span>
          </div>
          <span className={`px-3 py-1 rounded-full text-sm font-bold ${store.isOpen ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
            {store.isOpen ? "Ouvert maintenant" : "Fermé"}
          </span>
        </div>

        {/* Horaires */}
        {Object.keys(store.operatingHours).length > 0 && (
          <div className="px-5 pb-4 grid grid-cols-2 sm:grid-cols-4 gap-2 border-t border-gray-100 pt-4">
            {Object.entries(store.operatingHours).map(([day, hours]) => (
              <div key={day} className="text-xs text-center">
                <span className="font-semibold text-gray-700 block">{days[day] ?? day}</span>
                <span className="text-gray-400">{hours.open} — {hours.close}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recherche */}
      <div className="relative mb-5">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Rechercher un produit..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] transition-all"
        />
      </div>

      {/* Filtres catégories */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">
        <button
          onClick={() => setActiveCategory("all")}
          className={`shrink-0 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
            activeCategory === "all"
              ? "bg-[#1a5c38] text-white"
              : "bg-white border border-gray-200 text-gray-600 hover:border-[#1a5c38]"
          }`}
        >
          Tout voir
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
              activeCategory === cat.id
                ? "bg-[#1a5c38] text-white"
                : "bg-white border border-gray-200 text-gray-600 hover:border-[#1a5c38]"
            }`}
          >
            {cat.emoji} {cat.name}
          </button>
        ))}
      </div>

      {/* Produits */}
      {filteredProducts.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-lg font-semibold">Aucun produit trouvé</p>
          {products.length === 0 && (
            <p className="text-sm mt-1">Cette boutique n&apos;a pas encore de produits</p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} store={store} />
          ))}
        </div>
      )}

      {/* Barre panier flottante */}
      {cartCount > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50">
          <Link
            href="/cart"
            className="flex items-center gap-3 bg-[#1a5c38] text-white px-6 py-3.5 rounded-2xl shadow-2xl hover:bg-[#144a2d] transition-all hover:-translate-y-0.5"
          >
            <div className="relative">
              <ShoppingCart size={20} />
              <span className="absolute -top-2 -right-2 w-5 h-5 bg-[#f97316] rounded-full text-[10px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            </div>
            <div className="text-left">
              <p className="text-xs text-white/70 leading-none">Mon panier</p>
              <p className="font-bold text-sm leading-tight">{cartTotal.toLocaleString()} FCFA</p>
            </div>
            <div className="ml-2 bg-[#f97316] rounded-xl px-3 py-1.5 text-sm font-bold flex items-center gap-1">
              <CheckCircle size={14} /> Commander
            </div>
          </Link>
        </div>
      )}
    </div>
  );
}
