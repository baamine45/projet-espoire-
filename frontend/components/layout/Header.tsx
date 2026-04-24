"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShoppingCart, Menu, X, MapPin, ChevronDown,
  History, User, Heart, LogOut, Shield, MessageCircle,
  Bell, ShoppingBag, Store, Package, Truck, CheckCircle, XCircle,
} from "lucide-react";
import { useCartStore } from "@/lib/cart-store";
import { useAuthStore } from "@/lib/auth-store";
import { useStoresStore } from "@/lib/stores-store";
import { useGeoStore, haversine, fmtDistance } from "@/lib/geo-store";
import { useCustomerSocket, type OrderStatusCustomerEvent } from "@/lib/useCustomerSocket";

type Notif = OrderStatusCustomerEvent & { id: number; read: boolean };

const STATUS_ICONS: Record<string, typeof Package> = {
  confirmed:        CheckCircle,
  preparing:        Package,
  out_for_delivery: Truck,
  delivered:        CheckCircle,
  cancelled:        XCircle,
};

const STATUS_COLORS: Record<string, string> = {
  confirmed:        "text-blue-600 bg-blue-50",
  preparing:        "text-purple-600 bg-purple-50",
  out_for_delivery: "text-orange-500 bg-orange-50",
  delivered:        "text-green-600 bg-green-50",
  cancelled:        "text-red-500 bg-red-50",
};

export default function Header() {
  const [cartOpen, setCartOpen]     = useState(false);
  const [userOpen, setUserOpen]     = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [storesOpen, setStoresOpen] = useState(false);
  const router = useRouter();

  // Stores Zustand
  const { cart, getTotalItems, getTotalAmount } = useCartStore();
  const { user, isAuthenticated, logout } = useAuthStore();

  const cartCount   = getTotalItems();
  const cartTotal   = getTotalAmount();
  const storeEntries = Object.entries(cart);

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Notifications temps réel
  const [notifOpen, setNotifOpen]   = useState(false);
  const [notifs, setNotifs]         = useState<Notif[]>([]);
  const unreadCount = notifs.filter((n) => !n.read).length;

  const customerId = mounted && isAuthenticated && user ? user.id ?? null : null;

  useCustomerSocket(customerId, {
    onStatusUpdate: useCallback((e: OrderStatusCustomerEvent) => {
      setNotifs((prev) => [{ ...e, id: Date.now(), read: false }, ...prev].slice(0, 20));
    }, []),
  });

  const openNotifs = () => {
    setNotifOpen((v) => !v);
    setCartOpen(false);
    setUserOpen(false);
    // Marquer tout comme lu à l'ouverture
    if (!notifOpen) setNotifs((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const { lat, lng } = useGeoStore();
  const userPos = lat !== null && lng !== null ? { lat, lng } : null;

  const { stores: apiStores, load: loadStores } = useStoresStore();
  useEffect(() => { loadStores(); }, [loadStores]);

  const handleLogout = () => {
    logout();
    setUserOpen(false);
    router.push("/");
  };

  // Initiales de l'utilisateur connecté
  const initials = user
    ? `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`
    : "?";

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="w-9 h-9 rounded-full bg-[#1a5c38] flex items-center justify-center">
              <span className="text-white font-bold text-sm">S</span>
            </div>
            <div className="leading-tight">
              <span className="font-bold text-[#1a5c38] text-lg block leading-none">SAMBA</span>
              <span className="text-[10px] text-gray-500 font-medium uppercase tracking-widest">MARKET</span>
            </div>
          </Link>

          {/* Nav desktop */}
          <nav className="hidden lg:flex items-center gap-5 text-sm text-gray-600">

            <Link href="/" className="hover:text-[#1a5c38] font-medium transition-colors">Accueil</Link>

            {/* Menu Boutiques avec dropdown */}
            <div className="relative">
              <button
                onClick={() => { setStoresOpen(!storesOpen); setUserOpen(false); setCartOpen(false); }}
                className="flex items-center gap-1 hover:text-[#1a5c38] font-medium transition-colors"
              >
                Boutiques
                <ChevronDown size={13} className={`transition-transform ${storesOpen ? "rotate-180" : ""}`} />
              </button>

              {storesOpen && (
                <div className="absolute left-0 top-9 w-72 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 overflow-hidden">
                  <div className="px-4 pt-3 pb-1">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wide">Nos 4 boutiques</p>
                  </div>
                  {apiStores.map((store) => {
                    const dist = userPos
                      ? haversine(userPos.lat, userPos.lng, store.latitude, store.longitude)
                      : null;
                    return (
                      <Link
                        key={store.id}
                        href={`/stores/${store.id}`}
                        onClick={() => setStoresOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition-colors group"
                      >
                        <div className="w-8 h-8 bg-[#1a5c38]/10 rounded-lg flex items-center justify-center shrink-0">
                          <Store size={15} className="text-[#1a5c38]" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-gray-800 group-hover:text-[#1a5c38] transition-colors truncate">
                            {store.name.replace("Supérette ", "")}
                          </p>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <p className="text-xs text-gray-400 truncate">{store.address}</p>
                            {dist !== null && (
                              <span className="shrink-0 flex items-center gap-0.5 text-[10px] font-bold text-[#1a5c38] bg-[#1a5c38]/10 px-1.5 py-0.5 rounded-full">
                                <MapPin size={8} />
                                {fmtDistance(dist)}
                              </span>
                            )}
                          </div>
                        </div>
                        <span className={`ml-auto shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded-full ${store.isOpen ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                          {store.isOpen ? "Ouvert" : "Fermé"}
                        </span>
                      </Link>
                    );
                  })}
                  <div className="border-t border-gray-100 px-4 py-2.5">
                    <Link href="/stores" onClick={() => setStoresOpen(false)}
                      className="flex items-center justify-center gap-1 text-xs font-semibold text-[#1a5c38] hover:underline">
                      Voir toutes les boutiques →
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link href="/#produits" className="hover:text-[#1a5c38] font-medium transition-colors">Produits</Link>
            <Link href="/#offres"  className="hover:text-[#1a5c38] font-medium transition-colors">Offres</Link>
            <span className="flex items-center gap-1 text-gray-400">
              <MapPin size={13} className="text-[#1a5c38]" /> Dakar
            </span>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">

            {/* Commande rapide */}
            <Link href="/stores" className="hidden sm:inline-flex btn-primary text-sm py-2 px-4">
              Commander
            </Link>

            {/* WhatsApp */}
            <a href="https://wa.me/221760184186" target="_blank" rel="noopener noreferrer"
              className="w-9 h-9 rounded-full bg-green-500 flex items-center justify-center hover:bg-green-600 transition-colors"
              title="Commander via WhatsApp">
              <MessageCircle size={18} className="text-white" />
            </a>

            {/* Panier */}
            <div className="relative">
              <button
                onClick={() => { setCartOpen(!cartOpen); setUserOpen(false); }}
                className="relative w-9 h-9 rounded-full border-2 border-gray-200 flex items-center justify-center hover:border-[#1a5c38] transition-colors"
              >
                <ShoppingCart size={18} className="text-gray-600" />
                {mounted && cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#f97316] rounded-full text-white text-[10px] font-bold flex items-center justify-center">
                    {cartCount > 9 ? "9+" : cartCount}
                  </span>
                )}
              </button>

              {/* Dropdown panier */}
              {cartOpen && (
                <div className="absolute right-0 top-12 w-80 bg-white rounded-xl shadow-xl border border-gray-100 z-50">
                  <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                    <h3 className="font-bold text-[#1a5c38] text-base">Mon Panier Samba</h3>
                    {cartCount > 0 && (
                      <span className="text-xs bg-[#f97316] text-white font-bold px-2 py-0.5 rounded-full">
                        {cartCount} article{cartCount > 1 ? "s" : ""}
                      </span>
                    )}
                  </div>

                  {storeEntries.length === 0 ? (
                    <div className="p-6 text-center text-gray-400">
                      <ShoppingBag size={28} className="mx-auto mb-2 opacity-40" />
                      <p className="text-sm font-medium">Panier vide</p>
                      <Link href="/stores" onClick={() => setCartOpen(false)}
                        className="mt-3 inline-block text-xs text-[#1a5c38] font-semibold hover:underline">
                        Voir les boutiques →
                      </Link>
                    </div>
                  ) : (
                    <>
                      <div className="divide-y divide-gray-50 max-h-52 overflow-y-auto">
                        {storeEntries.map(([storeId, storeData]) => {
                          const storeTotal = storeData.items.reduce(
                            (s, i) => s + (i.discountPrice ?? i.price) * i.quantity, 0
                          );
                          const itemCount = storeData.items.reduce((s, i) => s + i.quantity, 0);
                          return (
                            <div key={storeId} className="p-3 hover:bg-gray-50 transition-colors">
                              <div className="flex items-center justify-between">
                                <div>
                                  <p className="font-semibold text-sm text-gray-800">{storeData.storeName}</p>
                                  <p className="text-xs text-gray-400">{itemCount} article{itemCount > 1 ? "s" : ""}</p>
                                </div>
                                <span className="font-bold text-[#1a5c38] text-sm">
                                  {storeTotal.toLocaleString()} FCFA
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      <div className="p-3 bg-gray-50 rounded-b-xl">
                        <div className="flex justify-between items-center mb-3">
                          <span className="font-semibold text-gray-700">Total</span>
                          <span className="font-bold text-[#1a5c38] text-lg">
                            {cartTotal.toLocaleString()} FCFA
                          </span>
                        </div>
                        <div className="flex gap-2">
                          <Link href="/cart" onClick={() => setCartOpen(false)}
                            className="flex-1 text-center border-2 border-[#1a5c38] text-[#1a5c38] font-semibold py-2 rounded-lg text-sm hover:bg-[#1a5c38] hover:text-white transition-all">
                            Voir panier
                          </Link>
                          <Link href="/checkout" onClick={() => setCartOpen(false)}
                            className="flex-1 btn-primary justify-center py-2 text-sm">
                            Checkout
                          </Link>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Notifications */}
            {isAuthenticated && (
              <div className="relative">
                <button
                  onClick={openNotifs}
                  className="relative w-9 h-9 rounded-full border-2 border-gray-200 flex items-center justify-center hover:border-[#1a5c38] transition-colors"
                >
                  <Bell size={18} className="text-gray-600" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-white text-[9px] font-bold flex items-center justify-center">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 top-12 w-80 bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden">
                    <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                      <h3 className="font-bold text-gray-800 text-sm">Notifications</h3>
                      {notifs.length > 0 && (
                        <button onClick={() => setNotifs([])} className="text-xs text-gray-400 hover:text-red-500 transition-colors">
                          Tout effacer
                        </button>
                      )}
                    </div>

                    {notifs.length === 0 ? (
                      <div className="p-8 text-center text-gray-400">
                        <Bell size={28} className="mx-auto mb-2 opacity-30" />
                        <p className="text-sm font-medium">Aucune notification</p>
                        <p className="text-xs mt-1">Vous serez alerté à chaque mise à jour de commande</p>
                      </div>
                    ) : (
                      <div className="divide-y divide-gray-50 max-h-72 overflow-y-auto">
                        {notifs.map((n) => {
                          const Icon = STATUS_ICONS[n.status] ?? Bell;
                          const color = STATUS_COLORS[n.status] ?? "text-gray-500 bg-gray-50";
                          const time = new Date(n.changedAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
                          return (
                            <Link
                              key={n.id}
                              href={`/orders/${n.orderId}`}
                              onClick={() => setNotifOpen(false)}
                              className="flex items-start gap-3 px-4 py-3 hover:bg-gray-50 transition-colors"
                            >
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${color}`}>
                                <Icon size={14} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold text-gray-900 leading-tight">{n.title}</p>
                                <p className="text-xs text-gray-500 mt-0.5">{n.body}</p>
                                <p className="text-xs text-gray-400 mt-1">
                                  Commande #{n.orderNumber} · {time}
                                </p>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    )}

                    <div className="border-t border-gray-100 px-4 py-2.5">
                      <Link href="/orders" onClick={() => setNotifOpen(false)}
                        className="flex items-center justify-center gap-1 text-xs font-semibold text-[#1a5c38] hover:underline">
                        Voir toutes mes commandes →
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Utilisateur */}
            {isAuthenticated && user ? (
              <div className="relative">
                <button
                  onClick={() => { setUserOpen(!userOpen); setCartOpen(false); }}
                  className="flex items-center gap-1.5"
                >
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#1a5c38] to-[#2d7a4f] flex items-center justify-center text-white font-bold text-sm">
                    {initials}
                  </div>
                  <ChevronDown size={14} className={`text-gray-500 hidden sm:block transition-transform ${userOpen ? "rotate-180" : ""}`} />
                </button>

                {userOpen && (
                  <div className="absolute right-0 top-12 w-52 bg-white rounded-xl shadow-xl border border-gray-100 z-50 py-1">
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="font-bold text-gray-800 text-sm">{user.firstName} {user.lastName}</p>
                      <p className="text-xs text-[#1a5c38] font-medium">{user.email}</p>
                    </div>
                    {[
                      { icon: History, label: "Mes Commandes",   href: "/orders"  },
                      { icon: User,    label: "Mon Compte",       href: "/account" },
                      { icon: Heart,   label: "Fidélité Samba",   href: "/loyalty" },
                      ...(user.role === "store_admin" || user.role === "super_admin"
                        ? [{ icon: Shield, label: "Espace Admin", href: user.role === "super_admin" ? "/superadmin/dashboard" : "/admin/dashboard" }]
                        : []),
                    ].map(({ icon: Icon, label, href }) => (
                      <Link key={label} href={href}
                        onClick={() => setUserOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                        <Icon size={15} className="text-[#1a5c38]" />
                        {label}
                      </Link>
                    ))}
                    <div className="border-t border-gray-100 mt-1">
                      <button onClick={handleLogout}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors w-full">
                        <LogOut size={15} /> Déconnexion
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login"
                  className="hidden sm:inline-flex items-center text-sm font-semibold text-gray-600 hover:text-[#1a5c38] transition-colors">
                  Connexion
                </Link>
                <Link href="/register"
                  className="hidden sm:inline-flex border-2 border-[#1a5c38] text-[#1a5c38] hover:bg-[#1a5c38] hover:text-white text-sm font-bold px-4 py-1.5 rounded-full transition-all">
                  S&apos;inscrire
                </Link>
              </div>
            )}

            {/* Menu mobile */}
            <button onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden w-9 h-9 rounded-full border-2 border-gray-200 flex items-center justify-center">
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </div>

      {/* Menu mobile */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-gray-100 px-4 py-4 space-y-2">
          {[
            { label: "Accueil",            href: "/"         },
            { label: "Boutiques",          href: "/stores"   },
            { label: "Produits",           href: "/#produits"},
            { label: "Offres du moment",   href: "/#offres"  },
            { label: "Mes commandes",      href: "/orders"   },
            { label: "Mon compte",         href: "/account"  },
          ].map(({ label, href }) => (
            <Link key={label} href={href}
              onClick={() => setMobileOpen(false)}
              className="block text-sm font-medium text-gray-700 hover:text-[#1a5c38] py-2 border-b border-gray-50 last:border-0 transition-colors">
              {label}
            </Link>
          ))}
          {!isAuthenticated ? (
            <div className="flex gap-2 pt-2">
              <Link href="/login"    className="flex-1 text-center border-2 border-gray-200 text-gray-700 font-semibold py-2.5 rounded-xl text-sm">Connexion</Link>
              <Link href="/register" className="flex-1 btn-primary justify-center py-2.5 text-sm">S&apos;inscrire</Link>
            </div>
          ) : (
            <button onClick={() => { logout(); setMobileOpen(false); }}
              className="w-full flex items-center justify-center gap-2 text-sm text-red-500 font-semibold py-2.5 mt-1">
              <LogOut size={14} /> Déconnexion
            </button>
          )}
        </div>
      )}

      {/* Overlay */}
      {(cartOpen || userOpen || storesOpen || notifOpen) && (
        <div className="fixed inset-0 z-40" onClick={() => { setCartOpen(false); setUserOpen(false); setStoresOpen(false); setNotifOpen(false); }} />
      )}
    </header>
  );
}
