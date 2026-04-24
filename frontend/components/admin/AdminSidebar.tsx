"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, Package, ShoppingBag, BarChart3,
  Tag, Settings, LogOut, ChevronLeft, Menu, X,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useAuthStore } from "@/lib/auth-store";
import { stores as storesApi } from "@/lib/api";

const navItems = [
  { href: "/admin/dashboard",   label: "Dashboard",    icon: LayoutDashboard },
  { href: "/admin/orders",      label: "Commandes",    icon: ShoppingBag },
  { href: "/admin/products",    label: "Produits",     icon: Package },
  { href: "/admin/inventory",   label: "Stock",        icon: BarChart3 },
  { href: "/admin/categories",  label: "Catégories",   icon: Tag },
  { href: "/admin/settings",    label: "Paramètres",   icon: Settings },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [store, setStore] = useState<Record<string, any> | null>(null);

  useEffect(() => {
    if (!user?.storeId) return;
    storesApi.get(user.storeId).then((s) => setStore(s as Record<string, unknown>)).catch(() => {});
  }, [user?.storeId]);

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={`flex items-center gap-2 p-4 border-b border-white/10 ${collapsed ? "justify-center" : ""}`}>
        <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center shrink-0">
          <span className="text-white font-black text-sm">S</span>
        </div>
        {!collapsed && (
          <div>
            <p className="text-white font-black text-sm leading-none">SAMBA</p>
            <p className="text-white/50 text-[9px] font-medium uppercase tracking-widest">Admin Store</p>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="ml-auto hidden md:block text-white/40 hover:text-white transition-colors"
        >
          <ChevronLeft size={16} className={`transition-transform ${collapsed ? "rotate-180" : ""}`} />
        </button>
      </div>

      {/* Store info */}
      {!collapsed && (
        <div className="px-4 py-3 border-b border-white/10">
          <p className="text-white/50 text-xs font-medium">Boutique active</p>
          <p className="text-white font-bold text-sm truncate">
            {store ? store.name.replace("Supérette ", "") : "—"}
          </p>
          {store && (
            <span className={`mt-1 inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${
              store.isOpen ? "bg-green-500 text-white" : "bg-gray-400 text-white"
            }`}>
              {store.isOpen ? "Ouverte" : "Fermée"}
            </span>
          )}
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 py-4 px-2 space-y-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href} href={href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all font-medium text-sm ${
                active ? "bg-white text-[#1a5c38]" : "text-white/70 hover:text-white hover:bg-white/10"
              } ${collapsed ? "justify-center" : ""}`}
              title={collapsed ? label : undefined}
            >
              <Icon size={18} className="shrink-0" />
              {!collapsed && label}
            </Link>
          );
        })}
      </nav>

      {/* Bas */}
      <div className="p-3 border-t border-white/10 space-y-1">
        <Link href="/" className={`flex items-center gap-2 px-3 py-2 text-white/60 hover:text-white text-xs font-medium rounded-lg hover:bg-white/10 transition-all ${collapsed ? "justify-center" : ""}`}>
          <ChevronLeft size={14} />
          {!collapsed && "Vue client"}
        </Link>
        <button
          onClick={handleLogout}
          className={`w-full flex items-center gap-2 px-3 py-2 text-red-300 hover:text-white text-xs font-medium rounded-lg hover:bg-red-500/20 transition-all ${collapsed ? "justify-center" : ""}`}
        >
          <LogOut size={14} />
          {!collapsed && "Déconnexion"}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className={`hidden md:flex flex-col bg-gradient-to-b from-[#1a5c38] to-[#0f3d25] h-screen sticky top-0 transition-all duration-300 ${collapsed ? "w-16" : "w-56"}`}>
        <SidebarContent />
      </aside>

      {/* Mobile: bouton burger */}
      <button
        onClick={() => setMobileOpen(true)}
        className="md:hidden fixed top-4 left-4 z-50 w-9 h-9 bg-[#1a5c38] text-white rounded-xl flex items-center justify-center shadow-lg"
      >
        <Menu size={18} />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <>
          <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setMobileOpen(false)} />
          <aside className="fixed left-0 top-0 bottom-0 w-56 bg-gradient-to-b from-[#1a5c38] to-[#0f3d25] z-50 md:hidden flex flex-col">
            <button onClick={() => setMobileOpen(false)} className="absolute top-3 right-3 text-white/60 hover:text-white">
              <X size={18} />
            </button>
            <SidebarContent />
          </aside>
        </>
      )}
    </>
  );
}
