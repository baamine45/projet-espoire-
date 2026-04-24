"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Package, Clock, CheckCircle, XCircle, Truck,
  ChevronRight, Search, Loader2, MapPin,
} from "lucide-react";
// Clock, CheckCircle, XCircle, Truck utilisés dans statusConfig
import { orders as ordersApi } from "@/lib/api";
import { useAuthStore } from "@/lib/auth-store";
import { useCustomerSocket } from "@/lib/useCustomerSocket";
import MiniOrderTracker from "@/components/ui/MiniOrderTracker";

type Status = "all" | "pending" | "confirmed" | "preparing" | "out_for_delivery" | "delivered" | "cancelled";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type OrderRow = Record<string, any>;

const statusConfig = {
  pending:          { label: "En attente",     icon: Clock,        color: "text-yellow-600 bg-yellow-50 border-yellow-200",  dot: "bg-yellow-400"  },
  confirmed:        { label: "Confirmée",       icon: CheckCircle,  color: "text-blue-600 bg-blue-50 border-blue-200",        dot: "bg-blue-500"    },
  preparing:        { label: "En préparation",  icon: Package,      color: "text-purple-600 bg-purple-50 border-purple-200",  dot: "bg-purple-500"  },
  out_for_delivery: { label: "En livraison",    icon: Truck,        color: "text-orange-600 bg-orange-50 border-orange-200",  dot: "bg-orange-500"  },
  delivered:        { label: "Livrée",          icon: CheckCircle,  color: "text-green-600 bg-green-50 border-green-200",     dot: "bg-green-500"   },
  cancelled:        { label: "Annulée",         icon: XCircle,      color: "text-red-500 bg-red-50 border-red-200",           dot: "bg-red-400"     },
};


const FILTER_TABS: { key: Status; label: string }[] = [
  { key: "all",              label: "Toutes"        },
  { key: "pending",          label: "En attente"    },
  { key: "preparing",        label: "En préparation"},
  { key: "out_for_delivery", label: "En livraison"  },
  { key: "delivered",        label: "Livrées"       },
  { key: "cancelled",        label: "Annulées"      },
];


export default function OrdersPage() {
  const [filter, setFilter]     = useState<Status>("all");
  const [search, setSearch]     = useState("");
  const [orderList, setOrderList] = useState<OrderRow[]>([]);
  const [loading, setLoading]   = useState(true);

  const { user } = useAuthStore();
  const customerId = user?.id ?? null;

  useEffect(() => {
    ordersApi.list()
      .then((data) => setOrderList(data as OrderRow[]))
      .catch(() => setOrderList([]))
      .finally(() => setLoading(false));
  }, []);

  // Mise à jour en temps réel du statut dans la liste
  useCustomerSocket(customerId, {
    onStatusUpdate: useCallback((e) => {
      setOrderList((prev) =>
        prev.map((o) =>
          o.id === e.orderId ? { ...o, orderStatus: e.status } : o
        )
      );
    }, []),
  });

  const filtered = orderList.filter((o) => {
    const matchStatus = filter === "all" || o.orderStatus === filter;
    const storeName = typeof o.storeId === "object" && o.storeId !== null
      ? String((o.storeId as Record<string, unknown>).name ?? "")
      : String(o.storeName ?? "");
    const matchSearch =
      (o.orderNumber ?? "").toLowerCase().includes(search.toLowerCase()) ||
      storeName.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const activeCount = orderList.filter(
    (o) => !["delivered", "cancelled"].includes(o.orderStatus)
  ).length;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">

      {/* En-tête */}
      <div className="mb-6">
        <h1 className="text-2xl font-black text-gray-900">Mes Commandes</h1>
        <p className="text-gray-500 text-sm mt-1">
          {loading
            ? "Chargement…"
            : `${orderList.length} commande${orderList.length > 1 ? "s" : ""} au total${activeCount > 0 ? ` · ${activeCount} en cours` : ""}`
          }
        </p>
      </div>

      {/* Filtres par statut */}
      <div className="flex gap-2 overflow-x-auto pb-1 mb-4 scrollbar-hide">
        {FILTER_TABS.map(({ key, label }) => {
          const count = key === "all" ? orderList.length : orderList.filter(o => o.orderStatus === key).length;
          return (
            <button key={key} onClick={() => setFilter(key)}
              className={`shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-all ${
                filter === key
                  ? "bg-[#1a5c38] text-white shadow-sm"
                  : "bg-white border border-gray-200 text-gray-600 hover:border-gray-300"
              }`}>
              {label}
              {count > 0 && (
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                  filter === key ? "bg-white/20" : "bg-gray-100 text-gray-500"
                }`}>{count}</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Recherche */}
      <div className="relative mb-6">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text" placeholder="Numéro de commande ou boutique..."
          value={search} onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] transition-all"
        />
      </div>

      {/* Liste */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 size={32} className="animate-spin text-[#1a5c38]" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <Package size={48} className="mx-auto mb-3 opacity-30" />
          <p className="font-semibold text-base">Aucune commande trouvée</p>
          {filter !== "all" && (
            <button onClick={() => setFilter("all")} className="mt-3 text-sm text-[#1a5c38] font-semibold hover:underline">
              Voir toutes les commandes
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => {
            const status = (order.orderStatus ?? "pending") as keyof typeof statusConfig;
            const cfg    = statusConfig[status] ?? statusConfig.pending;
            const Icon   = cfg.icon;
            const createdAt = order.createdAt ? new Date(order.createdAt) : null;
            const dateStr   = createdAt?.toLocaleDateString("fr-FR", { day: "numeric", month: "long" }) ?? "";
            const timeStr   = createdAt?.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) ?? "";
            const storeName = typeof order.storeId === "object" && order.storeId !== null
              ? String((order.storeId as Record<string, unknown>).name ?? "Boutique")
              : String(order.storeName ?? "Boutique");
            const isActive = !["delivered", "cancelled"].includes(status);

            return (
              <Link key={order.id} href={`/orders/${order.id}`}
                className={`block bg-white rounded-2xl border shadow-sm hover:shadow-md transition-all group overflow-hidden ${
                  isActive ? "border-[#1a5c38]/20" : "border-gray-100"
                }`}>

                {/* Bandeau "en cours" */}
                {isActive && (
                  <div className="px-5 py-2 bg-[#1a5c38]/5 border-b border-[#1a5c38]/10 flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full animate-pulse ${cfg.dot}`} />
                    <span className="text-xs font-semibold text-[#1a5c38]">Commande en cours · mise à jour en temps réel</span>
                  </div>
                )}

                <div className="p-5">
                  {/* Ligne 1 : numéro + statut + montant */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-black text-gray-900">#{order.orderNumber}</span>
                        <span className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full border ${cfg.color}`}>
                          <Icon size={11} />
                          {cfg.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                        <span>{dateStr} à {timeStr}</span>
                        {storeName && (
                          <span className="flex items-center gap-1">
                            <MapPin size={10} /> {storeName}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-black text-[#1a5c38] text-lg leading-tight">
                        {Number(order.finalAmount ?? 0).toLocaleString()}
                        <span className="text-xs font-semibold ml-1">FCFA</span>
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {order.items?.length ?? 0} article{(order.items?.length ?? 0) > 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>

                  {/* Articles */}
                  <p className="text-xs text-gray-500 mb-4 truncate">
                    {(order.items ?? []).map((i: Record<string, unknown>) =>
                      `${i.name} ×${i.quantity}`
                    ).join(" · ") || "—"}
                  </p>

                  {/* Tracker étapes */}
                  <MiniOrderTracker status={status} />
                </div>

                {/* Pied de carte */}
                <div className="px-5 py-2.5 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-xs">
                  <span className="text-gray-400">
                    Livraison : {Number(order.deliveryFee ?? 0).toLocaleString()} FCFA incluse
                  </span>
                  <span className="flex items-center gap-1 text-[#1a5c38] font-bold group-hover:gap-2 transition-all">
                    Suivre la commande <ChevronRight size={13} />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
