"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Store, Users, BarChart3,
  Settings, LogOut, Shield, ChevronLeft,
} from "lucide-react";

const navItems = [
  { href: "/superadmin/dashboard", label: "Dashboard global",  icon: LayoutDashboard },
  { href: "/superadmin/stores",    label: "Boutiques",          icon: Store           },
  { href: "/superadmin/users",     label: "Utilisateurs",       icon: Users           },
  { href: "/superadmin/reports",   label: "Rapports",           icon: BarChart3       },
  { href: "/superadmin/settings",  label: "Configuration",      icon: Settings        },
];

export default function SuperAdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex flex-col bg-gradient-to-b from-[#0f2d1a] to-[#081a0f] h-screen sticky top-0 w-60">
      {/* Logo */}
      <div className="flex items-center gap-2 p-4 border-b border-white/10">
        <div className="w-8 h-8 bg-[#f97316] rounded-lg flex items-center justify-center shrink-0">
          <Shield size={16} className="text-white" />
        </div>
        <div>
          <p className="text-white font-black text-sm leading-none">SAMBA</p>
          <p className="text-white/40 text-[9px] font-bold uppercase tracking-widest">Super Admin</p>
        </div>
      </div>

      {/* Stats rapides */}
      <div className="px-4 py-3 border-b border-white/10 grid grid-cols-2 gap-2">
        {[
          { label: "Boutiques", value: "4" },
          { label: "Clients",   value: "322" },
        ].map((s) => (
          <div key={s.label} className="bg-white/5 rounded-lg p-2 text-center">
            <p className="text-white font-black text-lg leading-none">{s.value}</p>
            <p className="text-white/40 text-[9px] mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-2 space-y-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link key={href} href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all font-medium text-sm ${
                active ? "bg-[#f97316] text-white" : "text-white/60 hover:text-white hover:bg-white/10"
              }`}>
              <Icon size={17} className="shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Bas */}
      <div className="p-3 border-t border-white/10 space-y-1">
        <Link href="/" className="flex items-center gap-2 px-3 py-2 text-white/40 hover:text-white text-xs font-medium rounded-lg hover:bg-white/10 transition-all">
          <ChevronLeft size={13} /> Vue client
        </Link>
        <button className="w-full flex items-center gap-2 px-3 py-2 text-red-400 hover:text-white text-xs font-medium rounded-lg hover:bg-red-500/20 transition-all">
          <LogOut size={13} /> Déconnexion
        </button>
      </div>
    </aside>
  );
}
