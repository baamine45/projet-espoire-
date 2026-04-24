"use client";

import {
  TrendingUp, ShoppingBag, Users, Package,
  Clock, CheckCircle, Truck, AlertTriangle,
} from "lucide-react";

const stats = [
  { label: "Ventes aujourd'hui", value: "87.500 FCFA", change: "+12%", icon: TrendingUp, color: "text-[#1a5c38] bg-[#1a5c38]/10" },
  { label: "Commandes du jour",  value: "14",           change: "+3",   icon: ShoppingBag, color: "text-blue-600 bg-blue-50" },
  { label: "Nouveaux clients",   value: "6",            change: "+2",   icon: Users,       color: "text-purple-600 bg-purple-50" },
  { label: "Produits en rupture",value: "3",            change: "-1",   icon: Package,     color: "text-red-500 bg-red-50" },
];

const recentOrders = [
  { id: "SAM-28471", customer: "Khadim D.", total: 22500, status: "out_for_delivery", time: "il y a 5 min" },
  { id: "SAM-28470", customer: "Aminata S.", total: 8500,  status: "preparing",       time: "il y a 12 min" },
  { id: "SAM-28469", customer: "Moussa K.", total: 5200,  status: "confirmed",        time: "il y a 20 min" },
  { id: "SAM-28468", customer: "Fatou N.",  total: 14000, status: "delivered",        time: "il y a 35 min" },
  { id: "SAM-28467", customer: "Ibrahim L.",total: 3500,  status: "delivered",        time: "il y a 1h" },
];

const statusMap: Record<string, { label: string; color: string; icon: typeof Clock }> = {
  pending:           { label: "En attente",    color: "text-yellow-600 bg-yellow-100", icon: Clock },
  confirmed:         { label: "Confirmée",     color: "text-blue-600 bg-blue-100",     icon: CheckCircle },
  preparing:         { label: "Préparation",   color: "text-purple-600 bg-purple-100", icon: Package },
  out_for_delivery:  { label: "En livraison",  color: "text-orange-600 bg-orange-100", icon: Truck },
  delivered:         { label: "Livrée",        color: "text-green-600 bg-green-100",   icon: CheckCircle },
};

const topProducts = [
  { name: "Riz Brisé 25kg",     sold: 28, revenue: "308.000 FCFA", stock: 12 },
  { name: "Huile Végétale 5L",  sold: 19, revenue: "104.500 FCFA", stock: 8 },
  { name: "Eau minérale 1.5L",  sold: 45, revenue: "22.500 FCFA",  stock: 80 },
  { name: "Sucre 5kg",          sold: 15, revenue: "52.500 FCFA",  stock: 3 },
];

export default function AdminDashboardPage() {
  return (
    <div>
      {/* En-tête */}
      <div className="flex items-center justify-between mb-7">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Tableau de bord</h1>
          <p className="text-gray-500 text-sm">Lundi 7 avril 2024 · Samba Ba — Keur Massar</p>
        </div>
        <span className="flex items-center gap-1.5 text-sm font-semibold text-green-600 bg-green-100 px-3 py-1.5 rounded-full">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" /> Boutique ouverte
        </span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-gray-500 font-medium">{stat.label}</p>
                <p className="text-2xl font-black text-gray-900 mt-1">{stat.value}</p>
              </div>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.color}`}>
                <stat.icon size={18} />
              </div>
            </div>
            <p className={`text-xs font-semibold mt-2 ${stat.change.startsWith("+") ? "text-green-500" : "text-red-500"}`}>
              {stat.change} vs hier
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Commandes récentes */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h2 className="font-bold text-gray-900">Commandes récentes</h2>
            <a href="/admin/orders" className="text-xs text-[#1a5c38] font-semibold hover:underline">Voir tout</a>
          </div>
          <div className="divide-y divide-gray-50">
            {recentOrders.map((order) => {
              const cfg = statusMap[order.status];
              const Icon = cfg.icon;
              return (
                <div key={order.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-gray-50 transition-colors">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-gray-900">#{order.id}</span>
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${cfg.color} flex items-center gap-1`}>
                        <Icon size={10} /> {cfg.label}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">{order.customer} · {order.time}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-[#1a5c38] text-sm">{order.total.toLocaleString()} FCFA</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top produits + alertes stock */}
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100">
              <h2 className="font-bold text-gray-900">Top produits</h2>
            </div>
            <div className="divide-y divide-gray-50">
              {topProducts.map((p) => (
                <div key={p.name} className="px-5 py-3 flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-800 truncate">{p.name}</p>
                    <p className="text-xs text-gray-400">{p.sold} vendus</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-[#1a5c38]">{p.revenue}</p>
                    {p.stock <= 5 && (
                      <p className="text-[10px] text-red-500 font-semibold flex items-center gap-0.5 justify-end">
                        <AlertTriangle size={9} /> {p.stock} restants
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Graphique simplifié — ventes de la semaine */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <h2 className="font-bold text-gray-900 mb-4 text-sm">Ventes 7 derniers jours</h2>
            <div className="flex items-end gap-1.5 h-20">
              {[40, 65, 45, 80, 55, 90, 75].map((h, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <div
                    className={`w-full rounded-t-md transition-all ${i === 6 ? "bg-[#f97316]" : "bg-[#1a5c38]/30"}`}
                    style={{ height: `${h}%` }}
                  />
                  <span className="text-[9px] text-gray-400">
                    {["L","M","Me","J","V","S","D"][i]}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
