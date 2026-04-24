"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft, Package, Truck, CheckCircle,
  MapPin, Phone, MessageCircle, Star, RotateCcw,
  Loader2, XCircle, AlertCircle,
} from "lucide-react";
import { orders as ordersApi } from "@/lib/api";
import { useAuthStore } from "@/lib/auth-store";
import { useCustomerSocket } from "@/lib/useCustomerSocket";

type OrderStatus = "pending"|"confirmed"|"preparing"|"out_for_delivery"|"delivered"|"cancelled";

const statusConfig: Record<OrderStatus, { label: string; color: string }> = {
  pending:          { label: "En attente",   color: "text-yellow-600 bg-yellow-50 border-yellow-200" },
  confirmed:        { label: "Confirmée",    color: "text-blue-600 bg-blue-50 border-blue-200"       },
  preparing:        { label: "En préparation", color: "text-purple-600 bg-purple-50 border-purple-200" },
  out_for_delivery: { label: "En livraison", color: "text-orange-600 bg-orange-50 border-orange-200" },
  delivered:        { label: "Livrée",       color: "text-green-600 bg-green-50 border-green-200"    },
  cancelled:        { label: "Annulée",      color: "text-red-500 bg-red-50 border-red-200"          },
};

const paymentLabels: Record<string, string> = {
  orange_money: "Orange Money",
  wave:         "Wave",
  cod:          "Paiement à la livraison",
};

const progressSteps: { key: OrderStatus; icon: typeof Package; label: string; description: string }[] = [
  { key: "pending",          icon: Package,     label: "Commande reçue",    description: "Votre commande a été envoyée à la boutique"     },
  { key: "confirmed",        icon: CheckCircle, label: "Confirmée",          description: "La boutique a accepté votre commande"           },
  { key: "preparing",        icon: Package,     label: "En préparation",    description: "La boutique prépare vos articles"               },
  { key: "out_for_delivery", icon: Truck,       label: "En livraison",      description: "Le livreur est en route vers vous"              },
  { key: "delivered",        icon: CheckCircle, label: "Livrée",            description: "Commande livrée avec succès"                    },
];

const statusOrder: OrderStatus[] = [
  "pending","confirmed","preparing","out_for_delivery","delivered",
];

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [order,       setOrder]       = useState<Record<string, any> | null>(null);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState<string | null>(null);
  const [confirming,  setConfirming]  = useState(false);
  const [confirmed,   setConfirmed]   = useState(false);
  const [confirmErr,  setConfirmErr]  = useState<string | null>(null);

  const { user } = useAuthStore();
  const customerId = user?.id ?? null;

  // Mise à jour en temps réel du statut + historique
  useCustomerSocket(customerId, {
    onStatusUpdate: (e) => {
      if (e.orderId === id) {
        setOrder((prev) => {
          if (!prev) return prev;
          const newHistory = [
            ...(prev.statusHistory ?? []),
            { status: e.status, changedAt: e.changedAt, note: "" },
          ];
          return { ...prev, orderStatus: e.status, statusHistory: newHistory };
        });
      }
    },
  });

  useEffect(() => {
    ordersApi.get(id)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .then((data) => setOrder(data as Record<string, any>))
      .catch((err) => setError(err instanceof Error ? err.message : "Commande introuvable"))
      .finally(() => setLoading(false));
  }, [id]);

  // ── Le client confirme la réception ────────────────────────────────────────
  const handleConfirmDelivery = async () => {
    if (!order) return;
    setConfirming(true);
    setConfirmErr(null);
    try {
      await ordersApi.updateStatus(order.id ?? order._id, "delivered");
      setOrder({ ...order, orderStatus: "delivered" });
      setConfirmed(true);
    } catch (err) {
      setConfirmErr(err instanceof Error ? err.message : "Erreur lors de la confirmation.");
    } finally {
      setConfirming(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 size={36} className="animate-spin text-[#1a5c38]" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center text-gray-400">
        <XCircle size={48} className="mx-auto mb-3 opacity-30" />
        <p className="font-semibold text-lg">Commande introuvable</p>
        <p className="text-sm mt-1">{error}</p>
        <Link href="/orders" className="mt-5 inline-block text-[#1a5c38] font-semibold hover:underline text-sm">
          ← Retour à mes commandes
        </Link>
      </div>
    );
  }

  const status     = (order.orderStatus ?? "pending") as OrderStatus;
  const storeInfo  = order.storeId as Record<string, unknown> | null;
  const storeName  = typeof storeInfo === "object" ? String(storeInfo?.name ?? "Boutique") : "Boutique";
  const storePhone = typeof storeInfo === "object" ? String(storeInfo?.phone ?? "") : "";
  const storeAddr  = typeof storeInfo === "object" ? String(storeInfo?.address ?? "") : "";

  const currentIdx = statusOrder.indexOf(status);
  const isCancelled = status === "cancelled";
  const isDelivered = status === "delivered";
  const canConfirm  = status === "out_for_delivery";

  const createdAt = order.createdAt ? new Date(order.createdAt) : null;
  const dateStr   = createdAt?.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) ?? "";
  const timeStr   = createdAt?.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) ?? "";

  // Historique des statuts
  // Construire un map status → heure depuis l'historique
  const historyMap: Record<string, string> = {};
  (order.statusHistory as { status: string; changedAt: string }[] ?? []).forEach((h) => {
    historyMap[h.status] = new Date(h.changedAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  });

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link href="/orders" className="flex items-center gap-1 hover:text-[#1a5c38] transition-colors">
          <ChevronLeft size={14} /> Mes commandes
        </Link>
        <span>/</span>
        <span className="text-gray-800 font-medium">#{order.orderNumber}</span>
      </div>

      {/* Carte principale */}
      <div className={`rounded-2xl p-6 text-white mb-6 shadow-lg ${
        isCancelled ? "bg-gradient-to-br from-red-500 to-red-700" :
        isDelivered ? "bg-gradient-to-br from-green-600 to-green-800" :
        "bg-gradient-to-br from-[#1a5c38] to-[#2d7a4f]"
      }`}>
        <div className="flex items-start justify-between mb-5">
          <div>
            <p className="text-white/70 text-sm">Commande #{order.orderNumber}</p>
            <h1 className="text-xl font-black mt-0.5">{storeName}</h1>
            <p className="text-white/60 text-sm">{storeAddr}</p>
            <p className="text-white/50 text-xs mt-0.5">{dateStr} à {timeStr}</p>
          </div>
          <div className="text-right">
            <span className={`inline-block text-xs font-bold px-3 py-1 rounded-full border ${statusConfig[status]?.color ?? ""}`}>
              {statusConfig[status]?.label ?? status}
            </span>
            <p className="mt-2 font-black text-[#f5a623] text-2xl">
              {Number(order.finalAmount ?? 0).toLocaleString()} FCFA
            </p>
          </div>
        </div>

        {/* Barre de progression (masquée si annulée) */}
        {!isCancelled && (
          <div className="flex items-center justify-between mt-2">
            {progressSteps.map((step, i) => {
              const stepIdx = statusOrder.indexOf(step.key as OrderStatus);
              const isDone   = stepIdx <= currentIdx;
              const isActive = step.key === status;
              return (
                <div key={step.key} className="flex items-center">
                  <div className="flex flex-col items-center gap-1.5">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                      isActive ? "bg-[#f97316] ring-4 ring-orange-300/40" :
                      isDone   ? "bg-white/30" : "bg-white/10"
                    }`}>
                      <step.icon size={16} className={isDone || isActive ? "text-white" : "text-white/30"} />
                    </div>
                    <span className={`text-[9px] font-medium text-center leading-tight ${
                      isActive ? "text-[#f5a623]" : isDone ? "text-white/80" : "text-white/30"
                    }`}>{step.label}</span>
                  </div>
                  {i < progressSteps.length - 1 && (
                    <div className={`h-0.5 w-8 sm:w-12 mx-0.5 mb-4 ${isDone ? "bg-white/40" : "bg-white/10"}`} />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Bouton de confirmation de réception ── */}
      {canConfirm && !confirmed && (
        <div className="mb-6 bg-orange-50 border-2 border-orange-200 rounded-2xl p-5">
          <div className="flex items-start gap-3 mb-4">
            <Truck size={22} className="text-orange-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-gray-900">Votre commande est en chemin !</p>
              <p className="text-sm text-gray-500 mt-0.5">
                Le livreur arrive. Une fois la commande reçue, confirmez la livraison.
              </p>
            </div>
          </div>
          {confirmErr && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-3 py-2 mb-3">
              <AlertCircle size={14} /> {confirmErr}
            </div>
          )}
          <button
            onClick={handleConfirmDelivery}
            disabled={confirming}
            className="w-full flex items-center justify-center gap-2 bg-[#1a5c38] hover:bg-[#144a2d] text-white font-bold py-3.5 rounded-xl transition-colors disabled:opacity-70 text-sm"
          >
            {confirming
              ? <><Loader2 size={16} className="animate-spin" /> Confirmation...</>
              : <><CheckCircle size={16} /> J&apos;ai bien reçu ma commande</>
            }
          </button>
        </div>
      )}

      {/* Confirmation réussie */}
      {(confirmed || isDelivered) && (
        <div className="mb-6 bg-green-50 border-2 border-green-200 rounded-2xl p-5 flex items-center gap-3">
          <CheckCircle size={22} className="text-green-600 shrink-0" />
          <div>
            <p className="font-bold text-green-800">Livraison confirmée !</p>
            <p className="text-sm text-green-700 mt-0.5">Merci pour votre commande. À bientôt sur Samba Market !</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Tracker étapes */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <h2 className="font-bold text-gray-900 mb-5">Suivi de livraison</h2>
          {isCancelled ? (
            <div className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-xl p-4">
              <XCircle size={20} className="text-red-500 shrink-0" />
              <div>
                <p className="font-bold text-red-700 text-sm">Commande annulée</p>
                {historyMap["cancelled"] && <p className="text-xs text-red-400 mt-0.5">à {historyMap["cancelled"]}</p>}
              </div>
            </div>
          ) : (
            <div className="space-y-0">
              {progressSteps.map((step, i) => {
                const stepIdx  = statusOrder.indexOf(step.key);
                const isDone   = stepIdx <= currentIdx;
                const isActive = step.key === status;
                const time     = historyMap[step.key];
                return (
                  <div key={step.key} className="flex gap-4">
                    {/* Icône + ligne */}
                    <div className="flex flex-col items-center">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all ${
                        isActive ? "bg-[#f97316] ring-4 ring-orange-200" :
                        isDone   ? "bg-[#1a5c38]" : "bg-gray-100"
                      }`}>
                        <step.icon size={16} className={isDone || isActive ? "text-white" : "text-gray-300"} />
                      </div>
                      {i < progressSteps.length - 1 && (
                        <div className={`w-0.5 h-8 mt-1 ${isDone ? "bg-[#1a5c38]/30" : "bg-gray-100"}`} />
                      )}
                    </div>
                    {/* Texte */}
                    <div className="pb-6 pt-1.5 flex-1">
                      <div className="flex items-center justify-between">
                        <p className={`text-sm font-bold ${isActive ? "text-[#f97316]" : isDone ? "text-gray-900" : "text-gray-300"}`}>
                          {step.label}
                        </p>
                        {time && <span className="text-xs text-gray-400 font-medium">{time}</span>}
                      </div>
                      <p className={`text-xs mt-0.5 ${isActive ? "text-orange-500" : isDone ? "text-gray-400" : "text-gray-200"}`}>
                        {step.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Infos livraison + contact */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <h2 className="font-bold text-gray-900 mb-3 text-sm">Adresse de livraison</h2>
            <div className="flex items-start gap-2 text-sm text-gray-600">
              <MapPin size={15} className="text-[#1a5c38] mt-0.5 shrink-0" />
              <p>{order.deliveryAddress}</p>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600 mt-2">
              <Phone size={15} className="text-[#1a5c38] shrink-0" />
              <p>{order.deliveryPhone}</p>
            </div>
          </div>

          {storePhone && (
            <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
              <h2 className="font-bold text-gray-900 mb-3 text-sm">Contacter la boutique</h2>
              <div className="flex gap-2">
                <a href={`tel:${storePhone}`}
                  className="flex-1 flex items-center justify-center gap-1.5 bg-[#1a5c38] text-white text-xs font-bold py-2.5 rounded-xl hover:bg-[#144a2d] transition-colors">
                  <Phone size={13} /> Appeler
                </a>
                <a href={`https://wa.me/${storePhone.replace(/\D/g, "")}`} target="_blank"
                  className="flex-1 flex items-center justify-center gap-1.5 bg-green-500 text-white text-xs font-bold py-2.5 rounded-xl hover:bg-green-600 transition-colors">
                  <MessageCircle size={13} /> WhatsApp
                </a>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Articles commandés */}
      <div className="mt-5 bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
        <h2 className="font-bold text-gray-900 mb-4">Articles commandés</h2>
        <div className="space-y-3">
          {(order.items ?? []).map((item: Record<string, unknown>, i: number) => (
            <div key={i} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center text-lg">🛒</div>
                <div>
                  <p className="font-semibold text-sm text-gray-800">{String(item.name)}</p>
                  <p className="text-xs text-gray-400">
                    {Number(item.price).toLocaleString()} FCFA / {String(item.unit)}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-400">×{Number(item.quantity)}</p>
                <p className="font-bold text-[#1a5c38] text-sm">
                  {(Number(item.price) * Number(item.quantity)).toLocaleString()} FCFA
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Totaux */}
        <div className="mt-4 space-y-1.5 text-sm">
          <div className="flex justify-between text-gray-500">
            <span>Sous-total</span>
            <span>{Number(order.totalAmount ?? 0).toLocaleString()} FCFA</span>
          </div>
          <div className="flex justify-between text-gray-500">
            <span>Livraison</span>
            <span>{Number(order.deliveryFee ?? 0).toLocaleString()} FCFA</span>
          </div>
          {Number(order.discount ?? 0) > 0 && (
            <div className="flex justify-between text-green-600">
              <span>Réduction</span>
              <span>-{Number(order.discount).toLocaleString()} FCFA</span>
            </div>
          )}
          <div className="h-px bg-gray-100 my-1" />
          <div className="flex justify-between font-black text-gray-900">
            <span>Total payé</span>
            <span className="text-[#1a5c38]">{Number(order.finalAmount ?? 0).toLocaleString()} FCFA</span>
          </div>
          <p className="text-xs text-gray-400">
            Paiement : {paymentLabels[String(order.paymentMethod)] ?? order.paymentMethod}
            {" · "}
            <span className={order.paymentStatus === "completed" ? "text-green-600 font-semibold" : "text-orange-500 font-semibold"}>
              {order.paymentStatus === "completed" ? "Payé" : "En attente"}
            </span>
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-5 grid grid-cols-2 gap-3">
        <button className="flex items-center justify-center gap-2 border-2 border-gray-200 text-gray-600 font-semibold py-3 rounded-xl hover:border-[#1a5c38] hover:text-[#1a5c38] transition-all text-sm">
          <Star size={15} /> Laisser un avis
        </button>
        <button className="flex items-center justify-center gap-2 border-2 border-[#1a5c38] text-[#1a5c38] font-semibold py-3 rounded-xl hover:bg-[#1a5c38] hover:text-white transition-all text-sm">
          <RotateCcw size={15} /> Recommander
        </button>
      </div>
    </div>
  );
}
