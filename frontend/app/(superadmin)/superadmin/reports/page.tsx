import { TrendingUp, Download, Calendar } from "lucide-react";

const monthlyData = [
  { month: "Novembre", orders: 420, revenue: 1250000, clients: 58 },
  { month: "Décembre", orders: 510, revenue: 1580000, clients: 72 },
  { month: "Janvier",  orders: 380, revenue: 1100000, clients: 44 },
  { month: "Février",  orders: 620, revenue: 1890000, clients: 89 },
  { month: "Mars",     orders: 580, revenue: 1720000, clients: 76 },
  { month: "Avril",    orders: 847, revenue: 2450000, clients: 112 },
];

const storeRevenue = [
  { name: "Samba Ba — Keur Massar", revenue: 1050000, orders: 312, avg: 3365  },
  { name: "Samba Ba — Almadies 2",  revenue: 785000,  orders: 218, avg: 3601  },
  { name: "Rahmatoulah",            revenue: 398000,  orders: 187, avg: 2128  },
  { name: "ISB Samba Ba",           revenue: 217000,  orders: 130, avg: 1669  },
];

const maxRevenue = Math.max(...monthlyData.map(d => d.revenue));

export default function SuperAdminReportsPage() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Rapports financiers</h1>
          <p className="text-gray-500 text-sm">Données consolidées toutes boutiques</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 border border-gray-200 text-gray-600 px-4 py-2.5 rounded-xl text-sm font-semibold hover:border-gray-300 transition-all">
            <Calendar size={14} /> Avril 2024
          </button>
          <button className="flex items-center gap-2 bg-[#1a5c38] text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#144a2d] transition-colors">
            <Download size={14} /> Exporter CSV
          </button>
        </div>
      </div>

      {/* KPIs du mois */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-7">
        {[
          { label: "Revenus Avril",    value: "2.450.000 FCFA", sub: "+42% vs Mars"  },
          { label: "Commandes",         value: "847",             sub: "+46% vs Mars"  },
          { label: "Panier moyen",      value: "2.893 FCFA",     sub: "+2% vs Mars"   },
          { label: "Nouveaux clients",  value: "112",             sub: "+47% vs Mars"  },
        ].map((k) => (
          <div key={k.label} className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
            <p className="text-xs text-gray-500 font-medium">{k.label}</p>
            <p className="text-xl font-black text-gray-900 mt-1">{k.value}</p>
            <p className="text-xs text-green-500 font-semibold mt-1">{k.sub}</p>
          </div>
        ))}
      </div>

      {/* Graphique évolution mensuelle */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm mb-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-bold text-gray-900 flex items-center gap-2">
            <TrendingUp size={16} className="text-[#1a5c38]" /> Évolution sur 6 mois
          </h2>
        </div>
        <div className="flex items-end gap-3 h-36">
          {monthlyData.map((d, i) => (
            <div key={d.month} className="flex-1 flex flex-col items-center gap-2">
              <span className="text-[10px] font-bold text-gray-500">
                {(d.revenue / 1000).toFixed(0)}k
              </span>
              <div className="w-full flex flex-col items-center gap-1">
                <div
                  className={`w-full rounded-t-xl transition-all ${i === 5 ? "bg-[#f97316]" : "bg-[#1a5c38]/40"}`}
                  style={{ height: `${(d.revenue / maxRevenue) * 100}px` }}
                />
              </div>
              <span className="text-[9px] text-gray-400 font-medium">{d.month.slice(0,3)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Tableau détaillé par boutique */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-6">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-bold text-gray-900">Détail par boutique — Avril 2024</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                {["Boutique","Revenus","Commandes","Panier moyen","Part du total"].map((h) => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {storeRevenue.map((store) => {
                const totalRevenue = storeRevenue.reduce((s, r) => s + r.revenue, 0);
                const share = Math.round((store.revenue / totalRevenue) * 100);
                return (
                  <tr key={store.name} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-4 font-semibold text-gray-800">{store.name}</td>
                    <td className="px-5 py-4 font-black text-[#1a5c38]">{store.revenue.toLocaleString()} FCFA</td>
                    <td className="px-5 py-4 text-gray-700">{store.orders}</td>
                    <td className="px-5 py-4 text-gray-700">{store.avg.toLocaleString()} FCFA</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden max-w-[80px]">
                          <div className="h-full bg-[#1a5c38] rounded-full" style={{ width: `${share}%` }} />
                        </div>
                        <span className="text-xs font-bold text-gray-600">{share}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tableau historique mensuel */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-bold text-gray-900">Historique mensuel</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                {["Mois","Commandes","Revenus","Nouveaux clients","Panier moyen"].map((h) => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {[...monthlyData].reverse().map((d) => (
                <tr key={d.month} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3 font-semibold text-gray-800">{d.month}</td>
                  <td className="px-5 py-3 text-gray-700">{d.orders}</td>
                  <td className="px-5 py-3 font-bold text-[#1a5c38]">{d.revenue.toLocaleString()} FCFA</td>
                  <td className="px-5 py-3 text-gray-700">{d.clients}</td>
                  <td className="px-5 py-3 text-gray-700">{Math.round(d.revenue / d.orders).toLocaleString()} FCFA</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
