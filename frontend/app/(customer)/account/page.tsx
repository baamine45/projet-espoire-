"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  User, Mail, Phone, MapPin, Lock, Bell,
  Shield, LogOut, ChevronRight, Edit2, Save, X,
  Loader2, CheckCircle, AlertCircle, Plus, Trash2,
  Package, Clock, Truck, XCircle,
} from "lucide-react";
import { useAuthStore } from "@/lib/auth-store";
import { users as usersApi, orders as ordersApi } from "@/lib/api";
import { useCustomerSocket } from "@/lib/useCustomerSocket";
import MiniOrderTracker from "@/components/ui/MiniOrderTracker";

const tabs = ["Profil", "Mes Commandes", "Adresses", "Sécurité", "Notifications"];

type OrderStatus = "pending"|"confirmed"|"preparing"|"out_for_delivery"|"delivered"|"cancelled";

const orderStatusConfig: Record<OrderStatus, { label: string; color: string; icon: typeof Package }> = {
  pending:          { label: "En attente",    color: "text-yellow-600 bg-yellow-50 border-yellow-200",  icon: Clock        },
  confirmed:        { label: "Confirmée",     color: "text-blue-600 bg-blue-50 border-blue-200",        icon: CheckCircle  },
  preparing:        { label: "En préparation",color: "text-purple-600 bg-purple-50 border-purple-200",  icon: Package      },
  out_for_delivery: { label: "En livraison",  color: "text-orange-600 bg-orange-50 border-orange-200",  icon: Truck        },
  delivered:        { label: "Livrée",        color: "text-green-600 bg-green-50 border-green-200",     icon: CheckCircle  },
  cancelled:        { label: "Annulée",       color: "text-red-500 bg-red-50 border-red-200",           icon: XCircle      },
};

export default function AccountPage() {
  const { user, setAuth, logout } = useAuthStore();
  const router = useRouter();

  const [activeTab, setActiveTab]   = useState("Profil");
  const [editMode, setEditMode]     = useState(false);
  const [saving, setSaving]         = useState(false);
  const [saveMsg, setSaveMsg]       = useState<{ ok: boolean; text: string } | null>(null);

  // Profil local (pré-rempli depuis le store)
  const [profile, setProfile] = useState({
    firstName: user?.firstName ?? "",
    lastName:  user?.lastName  ?? "",
    email:     user?.email     ?? "",
    phone:     user?.phone     ?? "",
  });

  // Commandes
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [orderList,    setOrderList]    = useState<Record<string, any>[]>([]);
  const [ordersLoaded, setOrdersLoaded] = useState(false);
  const [ordersLoading, setOrdersLoading] = useState(false);

  // Mise à jour statut en temps réel dans l'onglet commandes
  useCustomerSocket(user?.id ?? null, {
    onStatusUpdate: (e) => {
      setOrderList((prev) =>
        prev.map((o) => o.id === e.orderId ? { ...o, orderStatus: e.status } : o)
      );
    },
  });

  // Mot de passe
  const [pwd, setPwd]         = useState({ current: "", next: "", confirm: "" });
  const [pwdSaving, setPwdSaving]   = useState(false);
  const [pwdMsg, setPwdMsg]         = useState<{ ok: boolean; text: string } | null>(null);

  // Adresse rapide
  const [newAddr, setNewAddr] = useState({ label: "", address: "" });
  const [addrLoading, setAddrLoading] = useState(false);

  // Charger les commandes quand l'onglet est actif
  useEffect(() => {
    if (activeTab !== "Mes Commandes" || ordersLoaded) return;
    setOrdersLoading(true);
    ordersApi.list()
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .then((data) => setOrderList(data as Record<string, any>[]))
      .catch(() => setOrderList([]))
      .finally(() => { setOrdersLoading(false); setOrdersLoaded(true); });
  }, [activeTab, ordersLoaded]);

  // Synchroniser le profil quand l'utilisateur est chargé depuis le store
  useEffect(() => {
    if (user && !editMode) {
      setProfile({
        firstName: user.firstName ?? "",
        lastName:  user.lastName  ?? "",
        email:     user.email     ?? "",
        phone:     user.phone     ?? "",
      });
    }
  }, [user]);

  const initials = user
    ? `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase()
    : "?";

  // ── Sauvegarder le profil ──────────────────────────────────────────────────
  const handleSaveProfile = async () => {
    setSaving(true);
    setSaveMsg(null);
    try {
      const updated = await usersApi.updateProfile({
        firstName: profile.firstName,
        lastName:  profile.lastName,
        phone:     profile.phone,
      });
      // Mettre à jour l'utilisateur sans toucher aux tokens
      const state = useAuthStore.getState();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setAuth({ ...(user as any), ...(updated as any) }, state.token!, state.refreshToken ?? undefined);
      setSaveMsg({ ok: true, text: "Profil mis à jour avec succès !" });
      setEditMode(false);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      const isNetwork = !msg || msg.includes("fetch");
      if (isNetwork) {
        // Mode démo : mise à jour locale uniquement
        const state = useAuthStore.getState();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setAuth({ ...(user as any), ...profile }, state.token!, state.refreshToken ?? undefined);
        setSaveMsg({ ok: true, text: "Profil mis à jour (mode démo)." });
        setEditMode(false);
      } else {
        setSaveMsg({ ok: false, text: msg || "Erreur lors de la mise à jour." });
      }
    } finally {
      setSaving(false);
      setTimeout(() => setSaveMsg(null), 4000);
    }
  };

  // ── Changer le mot de passe ────────────────────────────────────────────────
  const handleChangePwd = async () => {
    if (pwd.next !== pwd.confirm) {
      setPwdMsg({ ok: false, text: "Les mots de passe ne correspondent pas." });
      return;
    }
    if (pwd.next.length < 8) {
      setPwdMsg({ ok: false, text: "Le nouveau mot de passe doit faire au moins 8 caractères." });
      return;
    }
    setPwdSaving(true);
    setPwdMsg(null);
    try {
      await usersApi.changePassword(pwd.current, pwd.next);
      setPwdMsg({ ok: true, text: "Mot de passe mis à jour !" });
      setPwd({ current: "", next: "", confirm: "" });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      const isNetwork = !msg || msg.includes("fetch");
      setPwdMsg({ ok: false, text: isNetwork ? "Serveur indisponible." : msg || "Erreur." });
    } finally {
      setPwdSaving(false);
      setTimeout(() => setPwdMsg(null), 4000);
    }
  };

  // ── Ajouter une adresse ───────────────────────────────────────────────────
  const handleAddAddress = async () => {
    if (!newAddr.label || !newAddr.address) return;
    setAddrLoading(true);
    try {
      const token = useAuthStore.getState().token;
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/users/addresses`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ label: newAddr.label, address: newAddr.address }),
      });
      if (res.ok) {
        const data = await res.json() as { data: { addresses: unknown[] } };
        const state = useAuthStore.getState();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setAuth({ ...(user as any), addresses: data.data.addresses }, state.token!, state.refreshToken ?? undefined);
      }
      setNewAddr({ label: "", address: "" });
    } catch { /* mode démo : ignorer */ } finally {
      setAddrLoading(false);
    }
  };

  // ── Déconnexion ───────────────────────────────────────────────────────────
  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-black text-gray-900 mb-7">Mon Compte</h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">

        {/* ── Sidebar ── */}
        <div className="md:col-span-1 space-y-3">
          {/* Avatar */}
          <div className="bg-white rounded-2xl border border-gray-100 p-5 text-center shadow-sm">
            <div className="w-16 h-16 bg-gradient-to-br from-[#1a5c38] to-[#2d7a4f] rounded-full flex items-center justify-center text-white text-2xl font-black mx-auto">
              {initials}
            </div>
            <p className="font-bold text-gray-900 mt-3">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-gray-400 truncate">{user?.email}</p>
            <span className="mt-2 inline-block bg-green-100 text-green-700 text-xs font-bold px-2.5 py-0.5 rounded-full">
              Client actif
            </span>
          </div>

          {/* Navigation */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            {tabs.map((tab) => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={`w-full flex items-center justify-between px-4 py-3.5 text-sm font-semibold transition-colors border-b border-gray-50 last:border-0 ${
                  activeTab === tab ? "bg-[#1a5c38]/5 text-[#1a5c38]" : "text-gray-600 hover:bg-gray-50"
                }`}>
                <span className="flex items-center gap-2">
                  {tab === "Profil"          && <User    size={14} />}
                  {tab === "Mes Commandes"  && <Package size={14} />}
                  {tab === "Adresses"       && <MapPin  size={14} />}
                  {tab === "Sécurité"       && <Lock    size={14} />}
                  {tab === "Notifications"  && <Bell    size={14} />}
                  {tab}
                </span>
                <ChevronRight size={13} className="text-gray-300" />
              </button>
            ))}
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2 px-4 py-3.5 text-sm font-semibold text-red-500 hover:bg-red-50 transition-colors"
            >
              <LogOut size={14} /> Déconnexion
            </button>
          </div>
        </div>

        {/* ── Contenu ── */}
        <div className="md:col-span-3">

          {/* Onglet Profil */}
          {activeTab === "Profil" && (
            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-bold text-gray-900">Informations personnelles</h2>
                {!editMode ? (
                  <button onClick={() => setEditMode(true)}
                    className="flex items-center gap-1.5 text-sm text-[#1a5c38] font-semibold hover:underline">
                    <Edit2 size={13} /> Modifier
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button onClick={() => { setEditMode(false); setProfile({ firstName: user?.firstName ?? "", lastName: user?.lastName ?? "", email: user?.email ?? "", phone: user?.phone ?? "" }); }}
                      className="flex items-center gap-1 text-sm text-gray-500 border border-gray-200 px-3 py-1.5 rounded-lg hover:border-gray-300">
                      <X size={13} /> Annuler
                    </button>
                    <button onClick={handleSaveProfile} disabled={saving}
                      className="flex items-center gap-1 text-sm text-white bg-[#1a5c38] px-3 py-1.5 rounded-lg hover:bg-[#144a2d] disabled:opacity-70">
                      {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
                      {saving ? "Sauvegarde..." : "Enregistrer"}
                    </button>
                  </div>
                )}
              </div>

              {saveMsg && (
                <div className={`mb-4 flex items-center gap-2 text-sm rounded-xl px-4 py-2.5 border ${
                  saveMsg.ok ? "bg-green-50 border-green-200 text-green-700" : "bg-red-50 border-red-200 text-red-600"
                }`}>
                  {saveMsg.ok ? <CheckCircle size={14} /> : <AlertCircle size={14} />}
                  {saveMsg.text}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { label: "Prénom",     key: "firstName", icon: User,  type: "text"  },
                  { label: "Nom",        key: "lastName",  icon: User,  type: "text"  },
                  { label: "Email",      key: "email",     icon: Mail,  type: "email" },
                  { label: "Téléphone",  key: "phone",     icon: Phone, type: "tel"   },
                ].map(({ label, key, icon: Icon, type }) => (
                  <div key={key}>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">{label}</label>
                    <div className="relative">
                      <Icon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type={type}
                        value={profile[key as keyof typeof profile]}
                        onChange={(e) => setProfile({ ...profile, [key]: e.target.value })}
                        disabled={!editMode || key === "email"}
                        className={`w-full pl-9 pr-3 py-2.5 border rounded-xl text-sm transition-all ${
                          editMode && key !== "email"
                            ? "border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38]"
                            : "border-gray-100 bg-gray-50 text-gray-700 cursor-default"
                        }`}
                      />
                    </div>
                    {key === "email" && editMode && (
                      <p className="text-xs text-gray-400 mt-1">L&apos;email ne peut pas être modifié.</p>
                    )}
                  </div>
                ))}
              </div>

              {/* Stats réelles */}
              <div className="mt-6 grid grid-cols-3 gap-3 pt-5 border-t border-gray-100">
                {[
                  { label: "Commandes",      value: String((user as any)?.totalOrders   ?? 0) },
                  { label: "Total dépensé",  value: `${((user as any)?.totalSpent ?? 0).toLocaleString()} F` },
                  { label: "Points fidélité",value: String((user as any)?.loyaltyPoints ?? 0) },
                ].map((stat) => (
                  <div key={stat.label} className="bg-gray-50 rounded-xl p-3 text-center">
                    <p className="font-black text-[#1a5c38] text-xl">{stat.value}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Onglet Mes Commandes */}
          {activeTab === "Mes Commandes" && (
            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-bold text-gray-900">Mes Commandes</h2>
                <Link href="/orders" className="text-sm text-[#1a5c38] font-semibold hover:underline flex items-center gap-1">
                  Toutes les commandes <ChevronRight size={13} />
                </Link>
              </div>

              {ordersLoading ? (
                <div className="flex justify-center py-10">
                  <Loader2 size={28} className="animate-spin text-[#1a5c38]" />
                </div>
              ) : orderList.length === 0 ? (
                <div className="text-center py-10 text-gray-400">
                  <Package size={40} className="mx-auto mb-3 opacity-30" />
                  <p className="font-semibold text-sm">Aucune commande pour l&apos;instant</p>
                  <Link href="/stores" className="mt-4 inline-block btn-primary text-sm py-2.5 px-5">
                    Découvrir les boutiques
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {orderList.slice(0, 5).map((order) => {
                    const status    = (order.orderStatus ?? "pending") as OrderStatus;
                    const cfg       = orderStatusConfig[status] ?? orderStatusConfig.pending;
                    const Icon      = cfg.icon;
                    const createdAt = order.createdAt ? new Date(order.createdAt) : null;
                    const dateStr   = createdAt?.toLocaleDateString("fr-FR", { day: "numeric", month: "short" }) ?? "";
                    const storeName = typeof order.storeId === "object" && order.storeId !== null
                      ? String((order.storeId as Record<string,unknown>).name ?? "Boutique")
                      : String(order.storeName ?? "Boutique");
                    const isActive  = !["delivered","cancelled"].includes(status);
                    return (
                      <Link key={order.id} href={`/orders/${order.id}`}
                        className={`block rounded-xl border overflow-hidden hover:shadow-sm transition-all group ${
                          isActive ? "border-[#1a5c38]/20" : "border-gray-100"
                        }`}>
                        {isActive && (
                          <div className="px-4 py-1.5 bg-[#1a5c38]/5 border-b border-[#1a5c38]/10 flex items-center gap-2">
                            <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                              status === "out_for_delivery" ? "bg-orange-500" : "bg-[#1a5c38]"
                            }`} />
                            <span className="text-[10px] font-semibold text-[#1a5c38]">En cours · temps réel</span>
                          </div>
                        )}
                        <div className="p-4">
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border ${cfg.color}`}>
                                <Icon size={12} />
                              </div>
                              <div className="min-w-0">
                                <p className="font-bold text-sm text-gray-900">#{order.orderNumber}</p>
                                <p className="text-xs text-gray-400 truncate">{storeName} · {dateStr}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <p className="font-bold text-[#1a5c38] text-sm">
                                {Number(order.finalAmount ?? 0).toLocaleString()} F
                              </p>
                              <ChevronRight size={13} className="text-gray-300 group-hover:text-[#1a5c38] transition-colors" />
                            </div>
                          </div>
                          <MiniOrderTracker status={status} />
                        </div>
                      </Link>
                    );
                  })}

                  {orderList.length > 5 && (
                    <Link href="/orders"
                      className="block text-center text-sm text-[#1a5c38] font-semibold py-3 border border-dashed border-[#1a5c38]/30 rounded-xl hover:bg-[#1a5c38]/5 transition-colors">
                      Voir les {orderList.length - 5} autres commandes →
                    </Link>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Onglet Adresses */}
          {activeTab === "Adresses" && (
            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
              <h2 className="font-bold text-gray-900 mb-5">Mes adresses</h2>

              {/* Adresses existantes */}
              <div className="space-y-3 mb-5">
                {((user as any)?.addresses?.length ?? 0) === 0 ? (
                  <p className="text-sm text-gray-400 text-center py-4">Aucune adresse enregistrée.</p>
                ) : (
                  ((user as any)?.addresses ?? []).map((addr: any) => (
                    <div key={addr._id ?? addr.id}
                      className={`flex items-start gap-3 p-4 rounded-xl border-2 ${addr.isDefault ? "border-[#1a5c38] bg-[#1a5c38]/5" : "border-gray-200"}`}>
                      <MapPin size={16} className={addr.isDefault ? "text-[#1a5c38] mt-0.5" : "text-gray-400 mt-0.5"} />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-sm text-gray-800">{addr.label}</p>
                          {addr.isDefault && (
                            <span className="text-[10px] bg-[#1a5c38] text-white font-bold px-1.5 py-0.5 rounded-full">
                              Par défaut
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-500 mt-0.5">{addr.address}</p>
                      </div>
                      <button className="text-gray-400 hover:text-red-500 transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* Ajouter une adresse */}
              <div className="border-t border-gray-100 pt-5">
                <p className="font-semibold text-sm text-gray-700 mb-3 flex items-center gap-1.5">
                  <Plus size={14} className="text-[#1a5c38]" /> Ajouter une adresse
                </p>
                <div className="space-y-3">
                  <input
                    type="text" placeholder="Libellé (ex: Domicile, Travail)"
                    value={newAddr.label}
                    onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] transition-all"
                  />
                  <input
                    type="text" placeholder="Adresse complète (quartier, rue, repère...)"
                    value={newAddr.address}
                    onChange={(e) => setNewAddr({ ...newAddr, address: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] transition-all"
                  />
                  <button
                    onClick={handleAddAddress}
                    disabled={!newAddr.label || !newAddr.address || addrLoading}
                    className="btn-primary py-2.5 px-5 text-sm disabled:opacity-50"
                  >
                    {addrLoading ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                    Ajouter
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Onglet Sécurité */}
          {activeTab === "Sécurité" && (
            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-5">
              <h2 className="font-bold text-gray-900">Sécurité du compte</h2>

              <div className="p-4 bg-gray-50 rounded-xl">
                <p className="font-semibold text-sm text-gray-800 mb-3 flex items-center gap-2">
                  <Lock size={14} className="text-[#1a5c38]" /> Changer le mot de passe
                </p>

                {pwdMsg && (
                  <div className={`mb-3 flex items-center gap-2 text-sm rounded-xl px-4 py-2.5 border ${
                    pwdMsg.ok ? "bg-green-50 border-green-200 text-green-700" : "bg-red-50 border-red-200 text-red-600"
                  }`}>
                    {pwdMsg.ok ? <CheckCircle size={14} /> : <AlertCircle size={14} />}
                    {pwdMsg.text}
                  </div>
                )}

                <div className="space-y-3">
                  <input type="password" placeholder="Mot de passe actuel"
                    value={pwd.current}
                    onChange={(e) => setPwd({ ...pwd, current: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] transition-all" />
                  <input type="password" placeholder="Nouveau mot de passe (8 caractères min.)"
                    value={pwd.next}
                    onChange={(e) => setPwd({ ...pwd, next: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] transition-all" />
                  <input type="password" placeholder="Confirmer le nouveau mot de passe"
                    value={pwd.confirm}
                    onChange={(e) => setPwd({ ...pwd, confirm: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] transition-all" />
                  <button
                    onClick={handleChangePwd}
                    disabled={!pwd.current || !pwd.next || !pwd.confirm || pwdSaving}
                    className="btn-primary py-2.5 px-6 text-sm disabled:opacity-50"
                  >
                    {pwdSaving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                    {pwdSaving ? "Mise à jour..." : "Mettre à jour"}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-3">
                  <Shield size={18} className="text-[#1a5c38]" />
                  <div>
                    <p className="font-semibold text-sm text-gray-800">Vérification en 2 étapes</p>
                    <p className="text-xs text-gray-400">Protection supplémentaire par SMS</p>
                  </div>
                </div>
                <div className="bg-gray-200 rounded-full w-12 h-6 relative">
                  <span className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full shadow" />
                </div>
              </div>
            </div>
          )}

          {/* Onglet Notifications */}
          {activeTab === "Notifications" && (
            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
              <h2 className="font-bold text-gray-900 mb-5">Préférences de notifications</h2>
              <div className="space-y-3">
                {[
                  { label: "Statut de commande",  desc: "Mises à jour en temps réel",       on: true  },
                  { label: "Promotions & offres",  desc: "Réductions et nouveaux produits",   on: true  },
                  { label: "Rappels panier",        desc: "Articles oubliés dans le panier",  on: false },
                  { label: "SMS de livraison",      desc: "Notification quand le livreur approche", on: true },
                  { label: "Newsletter",            desc: "Actualités Samba Market",           on: false },
                ].map((notif) => (
                  <div key={notif.label} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                    <div>
                      <p className="font-semibold text-sm text-gray-800">{notif.label}</p>
                      <p className="text-xs text-gray-400">{notif.desc}</p>
                    </div>
                    <div className={`w-11 h-6 rounded-full relative cursor-pointer transition-colors ${notif.on ? "bg-[#1a5c38]" : "bg-gray-300"}`}>
                      <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${notif.on ? "left-6" : "left-1"}`} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
