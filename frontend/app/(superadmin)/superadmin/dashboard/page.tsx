import { TrendingUp, Store, Users, ShoppingBag, ArrowUpRight } from "lucide-react";

const globalStats = [
  { label: "Chiffre d'affaires total", value: "2.450.000 FCFA", change: "+18%", icon: TrendingUp, color: "text-[#1a5c38] bg-[#1a5c38]/10" },
  { label: "Boutiques actives",         value: "4 / 4",          change: "+0",   icon: Store,       color: "text-blue-600 bg-blue-50"    },
  { label: "Clients enregistrés",       value: "322",            change: "+24",  icon: Users,       color: "text-purple-600 bg-purple-50"},
  { label: "Commandes ce mois",         value: "847",            change: "+12%", icon: ShoppingBag, color: "text-orange-600 bg-orange-50"},
];

const storePerf = [
  { name: "Samba Ba — Keur Massar",  orders: 312, revenue: "1.050.000", share: 43, status: "active" },
  { name: "Samba Ba — Almadies 2",   orders: 218, revenue: "785.000",   share: 32, status: "active" },
  { name: "Rahmatoulah",             orders: 187, revenue: "398.000",   share: 16, status: "active" },
  { name: "ISB Samba Ba",            orders: 130, revenue: "217.000",   share: 9,  status: "active" },
];

export default function SuperAdminDashboardPage() {
  return (
    <div>
      <div className="flex items-center justify-between mb-7">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Dashboard Global</h1>
          <p className="text-gray-500 text-sm">Vue consolidée de toutes les boutiques · Avril 2024</p>
        </div>
        <span className="text-xs font-bold bg-[#f97316] text-white px-3 py-1.5 rounded-full">Super Admin</span>
      </div>

      {/* Stats globales */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
        {globalStats.map((s) => (
          <div key={s.label} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-gray-500 font-medium">{s.label}</p>
                <p className="text-xl font-black text-gray-900 mt-1">{s.value}</p>
              </div>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.color}`}>
                <s.icon size={18} />
              </div>
            </div>
            <p className={`text-xs font-semibold mt-2 ${s.change.startsWith("+") ? "text-green-500" : "text-red-500"}`}>
              {s.change} ce mois
            </p>
          </div>
        ))}
      </div>

      {/* Performance par boutique */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-6">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-bold text-gray-900">Performance par boutique</h2>
          <a href="/superadmin/reports" className="text-xs text-[#1a5c38] font-semibold hover:underline flex items-center gap-1">
            Rapport complet <ArrowUpRight size={11} />
          </a>
        </div>
        <div className="divide-y divide-gray-50">
          {storePerf.map((store) => (
            <div key={store.name} className="px-6 py-4 flex items-center gap-4">
              <div className="w-10 h-10 bg-[#1a5c38]/10 rounded-xl flex items-center justify-center text-xl shrink-0">🏪</div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-gray-800 text-sm">{store.name}</p>
                <div className="flex items-center gap-3 mt-1.5">
                  <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-[#1a5c38] to-[#2d7a4f] rounded-full" style={{ width: `${store.share}%` }} />
                  </div>
                  <span className="text-xs text-gray-400 font-medium shrink-0">{store.share}%</span>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="font-black text-[#1a5c38] text-sm">{store.revenue} FCFA</p>
                <p className="text-xs text-gray-400">{store.orders} commandes</p>
              </div>
              <span className="w-2 h-2 bg-green-500 rounded-full shrink-0" />
            </div>
          ))}
        </div>
      </div>

      {/* Graphique des 6 derniers mois */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <h3 className="font-bold text-gray-900 mb-4">Évolution mensuelle (FCFA)</h3>
          <div className="flex items-end gap-2 h-28">
            {[55, 70, 45, 85, 65, 100].map((h, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div className={`w-full rounded-t-lg ${i === 5 ? "bg-[#f97316]" : "bg-[#1a5c38]/40"}`} style={{ height: `${h}%` }} />
                <span className="text-[9px] text-gray-400">{["N","D","J","F","M","A"][i]}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <h3 className="font-bold text-gray-900 mb-4">Répartition des paiements</h3>
          <div className="space-y-3">
            {[
              { method: "Orange Money", pct: 52, color: "bg-orange-500" },
              { method: "Wave",         pct: 31, color: "bg-blue-500"   },
              { method: "Cash (COD)",   pct: 17, color: "bg-[#1a5c38]"  },
            ].map((p) => (
              <div key={p.method}>
                <div className="flex justify-between text-xs font-medium mb-1">
                  <span className="text-gray-700">{p.method}</span>
                  <span className="text-gray-500">{p.pct}%</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className={`h-full ${p.color} rounded-full`} style={{ width: `${p.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
