"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Clock, CheckCircle, Truck, XCircle, Package,
  Search, Eye, Check, X, Bell, Loader2,
} from "lucide-react";
import { orders as ordersApi } from "@/lib/api";
import { useAuthStore } from "@/lib/auth-store";
import { useOrderSocket, type NewOrderEvent } from "@/lib/useOrderSocket";

type OrderStatus = "pending"|"confirmed"|"preparing"|"out_for_delivery"|"delivered"|"cancelled";

type Order = {
  id:            string;
  orderNumber:   string;
  customer:      string;
  phone:         string;
  address:       string;
  itemsCount:    number;
  total:         number;
  status:        OrderStatus;
  paymentMethod: string;
  paymentStatus: string;
  createdAt:     string;
  items:         { name: string; quantity: number; price: number; unit: string }[];
};

type Notif = { id: string; message: string; order: NewOrderEvent };

const statusConfig: Record<OrderStatus, { label: string; color: string; bg: string; icon: typeof Clock }> = {
  pending:          { label: "En attente",   color: "text-yellow-700", bg: "bg-yellow-100",  icon: Clock        },
  confirmed:        { label: "Confirmée",    color: "text-blue-700",   bg: "bg-blue-100",    icon: CheckCircle  },
  preparing:        { label: "Préparation",  color: "text-purple-700", bg: "bg-purple-100",  icon: Package      },
  out_for_delivery: { label: "En livraison", color: "text-orange-700", bg: "bg-orange-100",  icon: Truck        },
  delivered:        { label: "Livrée",       color: "text-green-700",  bg: "bg-green-100",   icon: CheckCircle  },
  cancelled:        { label: "Annulée",      color: "text-red-600",    bg: "bg-red-100",     icon: XCircle      },
};

const nextStatus: Partial<Record<OrderStatus, OrderStatus>> = {
  pending:          "confirmed",
  confirmed:        "preparing",
  preparing:        "out_for_delivery",
  out_for_delivery: "delivered",
};

const paymentLabels: Record<string, string> = {
  orange_money: "Orange Money",
  wave:         "Wave",
  cod:          "À la livraison",
};

function toOrder(raw: Record<string, unknown>): Order {
  const customer = raw.customerId as Record<string, unknown> | null;
  return {
    id:            String(raw._id ?? raw.id ?? ""),
    orderNumber:   String(raw.orderNumber ?? ""),
    customer:      customer
      ? `${customer.firstName ?? ""} ${customer.lastName ?? ""}`.trim()
      : "Client",
    phone:         String((customer?.phone ?? raw.deliveryPhone) ?? ""),
    address:       String(raw.deliveryAddress ?? ""),
    itemsCount:    (raw.items as unknown[])?.length ?? 0,
    total:         Number(raw.finalAmount ?? 0),
    status:        (raw.orderStatus as OrderStatus) ?? "pending",
    paymentMethod: String(raw.paymentMethod ?? ""),
    paymentStatus: String(raw.paymentStatus ?? ""),
    createdAt:     String(raw.createdAt ?? ""),
    items:         (raw.items as { name: string; quantity: number; price: number; unit: string }[]) ?? [],
  };
}

export default function AdminOrdersPage() {
  const { user } = useAuthStore();
  const rawUser  = user as Record<string, unknown> | null;
  const storeId  = rawUser?.storeId as string | null ?? null;
  const isSuperAdmin = rawUser?.role === "super_admin";

  const [orderList,  setOrderList]  = useState<Order[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState<string | null>(null);
  const [search,     setSearch]     = useState("");
  const [filter,     setFilter]     = useState<OrderStatus | "all">("all");
  const [selected,   setSelected]   = useState<string | null>(null);
  const [updating,   setUpdating]   = useState<string | null>(null);
  const [updateErr,  setUpdateErr]  = useState<string | null>(null);
  const [notifs,     setNotifs]     = useState<Notif[]>([]);

  // ── Charger les commandes depuis l'API ──────────────────────────────────────
  const loadOrders = useCallback(async () => {
    if (!storeId && !isSuperAdmin) {
      setLoading(false);
      setError("Aucune boutique associée à ce compte.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      if (!storeId) {
        // super_admin sans boutique assignée — pas de commandes à afficher
        setOrderList([]);
        setError("Super admin : sélectionnez une boutique pour voir ses commandes.");
        return;
      }
      const raw = await ordersApi.getStoreOrders(storeId);
      setOrderList((raw as Record<string, unknown>[]).map(toOrder));
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erreur de chargement";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [storeId, isSuperAdmin]);

  useEffect(() => { loadOrders(); }, [loadOrders]);

  // ── Socket : nouvelles commandes en temps réel ──────────────────────────────
  useOrderSocket(storeId, {
    onNewOrder: (event) => {
      // Ajouter la commande en tête de liste
      const newOrder: Order = {
        id:            event.orderId,
        orderNumber:   event.orderNumber,
        customer:      event.customer,
        phone:         "",
        address:       "",
        itemsCount:    event.itemsCount,
        total:         event.total,
        status:        "pending",
        paymentMethod: event.paymentMethod,
        paymentStatus: "pending",
        createdAt:     event.createdAt,
        items:         [],
      };
      setOrderList((prev) => [newOrder, ...prev]);

      // Notification toast
      const notif: Notif = {
        id:      event.orderId,
        message: `Nouvelle commande #${event.orderNumber} — ${event.customer} — ${event.total.toLocaleString()} FCFA`,
        order:   event,
      };
      setNotifs((prev) => [notif, ...prev.slice(0, 4)]);
      setTimeout(() => setNotifs((prev) => prev.filter((n) => n.id !== notif.id)), 6000);
    },
    onStatusUpdate: ({ orderId, status }) => {
      setOrderList((prev) =>
        prev.map((o) => o.id === orderId ? { ...o, status: status as OrderStatus } : o)
      );
    },
  });

  // ── Mettre à jour le statut ─────────────────────────────────────────────────
  const handleUpdateStatus = async (orderId: string, status: OrderStatus) => {
    setUpdating(orderId);
    setUpdateErr(null);
    try {
      await ordersApi.updateStatus(orderId, status);
      setOrderList((prev) =>
        prev.map((o) => o.id === orderId ? { ...o, status } : o)
      );
      // Si on ferme le panneau après livraison confirmée
      if (status === "delivered" || status === "cancelled") {
        setSelected(null);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erreur";
      setUpdateErr(msg.includes("403") || msg.includes("refusé")
        ? "Accès refusé — vérifiez que vous êtes bien l'admin de cette boutique."
        : `Erreur : ${msg}`
      );
      setTimeout(() => setUpdateErr(null), 5000);
    } finally {
      setUpdating(null);
    }
  };

  const filtered = orderList.filter((o) => {
    const matchFilter = filter === "all" || o.status === filter;
    const matchSearch =
      o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
      o.customer.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const pendingCount = orderList.filter((o) => o.status === "pending").length;
  const selectedOrder = selected ? orderList.find((o) => o.id === selected) : null;

  return (
    <div>
      {/* ── Notifications toast ── */}
      <div className="fixed top-4 right-4 z-50 space-y-2 w-80">
        {notifs.map((n) => (
          <div key={n.id}
            className="bg-[#1a5c38] text-white rounded-xl shadow-xl px-4 py-3 flex items-start gap-3 animate-in slide-in-from-right">
            <Bell size={18} className="shrink-0 mt-0.5 text-[#f5a623]" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold uppercase tracking-wide text-[#f5a623]">Nouvelle commande</p>
              <p className="text-sm font-semibold mt-0.5 leading-tight">{n.message}</p>
            </div>
            <button onClick={() => setNotifs((prev) => prev.filter((x) => x.id !== n.id))}
              className="text-white/60 hover:text-white shrink-0">
              <X size={14} />
            </button>
          </div>
        ))}
      </div>

      {/* ── Erreur mise à jour statut ── */}
      {updateErr && (
        <div className="mb-4 flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">
          <XCircle size={15} className="shrink-0" />
          {updateErr}
        </div>
      )}

      {/* ── Erreur chargement ── */}
      {error && (
        <div className="mb-4 flex items-center gap-2 bg-orange-50 border border-orange-200 text-orange-700 text-sm rounded-xl px-4 py-3">
          <XCircle size={15} className="shrink-0" />
          {error}
        </div>
      )}

      {/* ── En-tête ── */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Commandes</h1>
          <p className="text-gray-500 text-sm">{orderList.length} commande{orderList.length > 1 ? "s" : ""} au total</p>
        </div>
        <div className="flex items-center gap-2">
          {pendingCount > 0 && (
            <div className="flex items-center gap-2 bg-orange-50 border border-orange-200 rounded-xl px-3 py-2">
              <Clock size={14} className="text-orange-500" />
              <span className="text-sm font-bold text-orange-700">
                {pendingCount} en attente
              </span>
            </div>
          )}
          <button onClick={loadOrders}
            className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 transition-colors">
            <Loader2 size={15} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {/* ── Filtres ── */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Rechercher commande ou client..."
            value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] transition-all" />
        </div>
        <div className="flex gap-2 overflow-x-auto">
          {(["all","pending","confirmed","preparing","out_for_delivery","delivered","cancelled"] as (OrderStatus | "all")[]).map((s) => (
            <button key={s} onClick={() => setFilter(s)}
              className={`shrink-0 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                filter === s ? "bg-[#1a5c38] text-white" : "bg-white border border-gray-200 text-gray-600"
              }`}>
              {s === "all" ? "Toutes" : statusConfig[s as OrderStatus].label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* ── Tableau commandes ── */}
        <div className={selectedOrder ? "lg:col-span-2" : "lg:col-span-3"}>
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {loading ? (
              <div className="flex items-center justify-center py-16 text-gray-400">
                <Loader2 size={28} className="animate-spin" />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50">
                      {["Commande","Client","Montant","Statut","Paiement","Actions"].map((h) => (
                        <th key={h} className="text-left px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {filtered.map((order) => {
                      const cfg  = statusConfig[order.status];
                      const Icon = cfg.icon;
                      const next = nextStatus[order.status];
                      const isUpdating = updating === order.id;
                      return (
                        <tr key={order.id}
                          className={`hover:bg-gray-50 transition-colors ${selected === order.id ? "bg-[#1a5c38]/5" : ""}`}>
                          <td className="px-4 py-3 font-bold text-gray-900">
                            <p>#{order.orderNumber || order.id.slice(-6).toUpperCase()}</p>
                            <p className="text-xs text-gray-400 font-normal">
                              {new Date(order.createdAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                            </p>
                          </td>
                          <td className="px-4 py-3">
                            <p className="font-semibold text-gray-800">{order.customer}</p>
                            <p className="text-xs text-gray-400">{order.itemsCount} article{order.itemsCount > 1 ? "s" : ""}</p>
                          </td>
                          <td className="px-4 py-3 font-bold text-[#1a5c38]">
                            {order.total.toLocaleString()} FCFA
                          </td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.color}`}>
                              <Icon size={10} /> {cfg.label}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-gray-500 text-xs">
                            {paymentLabels[order.paymentMethod] ?? order.paymentMethod}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => setSelected(selected === order.id ? null : order.id)}
                                className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 transition-colors">
                                <Eye size={13} />
                              </button>
                              {next && (
                                <button
                                  onClick={() => handleUpdateStatus(order.id, next)}
                                  disabled={isUpdating}
                                  className="w-7 h-7 rounded-lg bg-[#1a5c38]/10 hover:bg-[#1a5c38]/20 flex items-center justify-center text-[#1a5c38] transition-colors disabled:opacity-50">
                                  {isUpdating ? <Loader2 size={12} className="animate-spin" /> : <Check size={13} />}
                                </button>
                              )}
                              {(order.status === "pending" || order.status === "confirmed") && (
                                <button
                                  onClick={() => handleUpdateStatus(order.id, "cancelled")}
                                  disabled={isUpdating}
                                  className="w-7 h-7 rounded-lg bg-red-50 hover:bg-red-100 flex items-center justify-center text-red-500 transition-colors disabled:opacity-50">
                                  <X size={13} />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {filtered.length === 0 && (
                  <div className="text-center py-12 text-gray-400">
                    <Package size={36} className="mx-auto mb-2 opacity-30" />
                    <p className="font-semibold">Aucune commande</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ── Détail commande ── */}
        {selectedOrder && (
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sticky top-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900">Détail commande</h3>
                <button onClick={() => setSelected(null)}
                  className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200">
                  <X size={13} />
                </button>
              </div>

              {/* Statut */}
              <div className={`flex items-center gap-2 px-3 py-2 rounded-xl mb-4 ${statusConfig[selectedOrder.status].bg}`}>
                <span className={`text-sm font-bold ${statusConfig[selectedOrder.status].color}`}>
                  {statusConfig[selectedOrder.status].label}
                </span>
              </div>

              {/* Infos client */}
              <div className="space-y-2 mb-4 pb-4 border-b border-gray-100">
                <p className="text-sm font-bold text-gray-800">{selectedOrder.customer}</p>
                {selectedOrder.phone && <p className="text-xs text-gray-500">{selectedOrder.phone}</p>}
                <p className="text-xs text-gray-500">{selectedOrder.address}</p>
                <p className="text-xs text-gray-400">
                  {paymentLabels[selectedOrder.paymentMethod] ?? selectedOrder.paymentMethod}
                  {" · "}
                  <span className={selectedOrder.paymentStatus === "completed" ? "text-green-600 font-semibold" : "text-orange-500 font-semibold"}>
                    {selectedOrder.paymentStatus === "completed" ? "Payé" : "En attente"}
                  </span>
                </p>
              </div>

              {/* Articles */}
              {selectedOrder.items.length > 0 && (
                <div className="space-y-2 mb-4 pb-4 border-b border-gray-100">
                  {selectedOrder.items.map((item, i) => (
                    <div key={i} className="flex items-center justify-between text-sm">
                      <span className="text-gray-700 truncate flex-1">{item.name} ×{item.quantity}</span>
                      <span className="font-semibold text-gray-900 ml-2">
                        {(item.price * item.quantity).toLocaleString()} F
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Total */}
              <div className="flex items-center justify-between mb-5">
                <span className="font-bold text-gray-900">Total</span>
                <span className="font-black text-[#1a5c38] text-lg">
                  {selectedOrder.total.toLocaleString()} FCFA
                </span>
              </div>

              {/* Actions de validation */}
              <div className="space-y-2">
                {nextStatus[selectedOrder.status] && (
                  <button
                    onClick={() => handleUpdateStatus(selectedOrder.id, nextStatus[selectedOrder.status]!)}
                    disabled={updating === selectedOrder.id}
                    className="w-full flex items-center justify-center gap-2 bg-[#1a5c38] hover:bg-[#144a2d] text-white font-bold py-2.5 rounded-xl text-sm transition-colors disabled:opacity-70">
                    {updating === selectedOrder.id
                      ? <Loader2 size={14} className="animate-spin" />
                      : <Check size={14} />}
                    Passer à : {statusConfig[nextStatus[selectedOrder.status]!].label}
                  </button>
                )}
                {(selectedOrder.status === "pending" || selectedOrder.status === "confirmed") && (
                  <button
                    onClick={() => handleUpdateStatus(selectedOrder.id, "cancelled")}
                    disabled={updating === selectedOrder.id}
                    className="w-full flex items-center justify-center gap-2 border-2 border-red-200 text-red-500 hover:bg-red-50 font-bold py-2.5 rounded-xl text-sm transition-colors disabled:opacity-70">
                    <X size={14} /> Annuler la commande
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
