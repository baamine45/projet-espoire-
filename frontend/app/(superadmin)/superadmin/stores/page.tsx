"use client";

import { useState } from "react";
import { Plus, Edit2, Power, MapPin, Star, ShoppingBag, TrendingUp } from "lucide-react";
import { mockStores } from "@/lib/mock-data";

export default function SuperAdminStoresPage() {
  const [stores, setStores] = useState(
    mockStores.map((s) => ({ ...s, revenue: Math.floor(Math.random() * 800000 + 200000), orders: Math.floor(Math.random() * 200 + 80) }))
  );

  const toggle = (id: string) =>
    setStores((prev) => prev.map((s) => s.id === id ? { ...s, status: s.status === "active" ? "inactive" : "active" as typeof s.status } : s));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Gestion des Boutiques</h1>
          <p className="text-gray-500 text-sm">{stores.filter(s => s.status === "active").length} actives sur {stores.length}</p>
        </div>
        <button className="btn-primary py-2.5 px-5"><Plus size={16} /> Ajouter une boutique</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {stores.map((store) => (
          <div key={store.id} className={`bg-white rounded-2xl border shadow-sm overflow-hidden ${store.status !== "active" ? "opacity-70" : "border-gray-100"}`}>
            <div className="h-24 bg-gradient-to-br from-[#1a5c38]/10 to-[#2d7a4f]/20 flex items-center justify-center relative">
              <span className="text-4xl">🏪</span>
              <span className={`absolute top-3 left-3 text-xs font-bold px-2.5 py-1 rounded-full ${store.status === "active" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
                {store.status === "active" ? "Active" : "Inactive"}
              </span>
            </div>
            <div className="p-5">
              <h3 className="font-bold text-gray-900">{store.name}</h3>
              <div className="flex items-center gap-1 mt-1 mb-3">
                <MapPin size={11} className="text-[#1a5c38]" />
                <p className="text-xs text-gray-500 truncate">{store.address}</p>
              </div>
              <div className="grid grid-cols-3 gap-2 mb-4">
                {[
                  { label: "Note",       value: `${store.rating}★`, icon: Star       },
                  { label: "Commandes",  value: String(store.orders), icon: ShoppingBag },
                  { label: "Revenus",    value: `${(store.revenue/1000).toFixed(0)}k`, icon: TrendingUp },
                ].map((m) => (
                  <div key={m.label} className="bg-gray-50 rounded-xl p-2.5 text-center">
                    <p className="font-black text-gray-900 text-base">{m.value}</p>
                    <p className="text-[10px] text-gray-400 mt-0.5">{m.label}</p>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <button className="flex-1 flex items-center justify-center gap-1.5 border border-gray-200 text-gray-600 text-xs font-semibold py-2.5 rounded-xl hover:border-[#1a5c38] hover:text-[#1a5c38] transition-all">
                  <Edit2 size={12} /> Modifier
                </button>
                <button onClick={() => toggle(store.id)}
                  className={`flex-1 flex items-center justify-center gap-1.5 text-xs font-semibold py-2.5 rounded-xl transition-all ${
                    store.status === "active"
                      ? "bg-red-50 text-red-600 hover:bg-red-100"
                      : "bg-green-50 text-green-600 hover:bg-green-100"
                  }`}>
                  <Power size={12} />
                  {store.status === "active" ? "Désactiver" : "Activer"}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
