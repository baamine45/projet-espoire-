"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  MapPin, ChevronLeft, Smartphone, Banknote, Loader2,
  CheckCircle, Copy, Phone, Lock, AlertCircle, LocateFixed, Navigation, Package,
} from "lucide-react";
import { useCartStore } from "@/lib/cart-store";
import { orders as ordersApi, SessionExpiredError } from "@/lib/api";
import { useAuthStore } from "@/lib/auth-store";
import { useGeoStore, requestGeolocation } from "@/lib/geo-store";
import type { PaymentMethod } from "@/lib/types";

const DEFAULT_STORE_PHONE = "+221 77 171 07 49";

const paymentMethods = [
  {
    id: "orange_money" as PaymentMethod,
    label: "Orange Money",
    emoji: "🟠",
    description: "Envoyez le montant sur le numéro Orange Money de la boutique",
    color: "border-orange-300 bg-orange-50",
    active: "border-orange-500 bg-orange-50 ring-2 ring-orange-300",
  },
  {
    id: "wave" as PaymentMethod,
    label: "Wave",
    emoji: "🔵",
    description: "Transférez via Wave sur le numéro de la boutique",
    color: "border-blue-300 bg-blue-50",
    active: "border-blue-500 bg-blue-50 ring-2 ring-blue-300",
  },
  {
    id: "cod" as PaymentMethod,
    label: "Paiement à la livraison",
    emoji: "💵",
    description: "Payez en cash directement au livreur",
    color: "border-green-300 bg-green-50",
    active: "border-green-500 bg-green-50 ring-2 ring-green-300",
  },
];

type Step = "address" | "payment" | "confirm" | "success";

export default function CheckoutPage() {
  const [step, setStep] = useState<Step>("address");
  const [payment, setPayment] = useState<PaymentMethod>("orange_money");
  const [loading, setLoading] = useState(false);
  const [orderRef, setOrderRef]   = useState("");
  const [orderId,  setOrderId]    = useState("");
  const [address, setAddress] = useState({
    quartier: "", adresse: "", complement: "", phone: "",
  });
  const [copied, setCopied] = useState<string | null>(null);
  const [orderError, setOrderError] = useState("");

  const { cart, getTotalAmount, clearAll } = useCartStore();
  const { isAuthenticated, user } = useAuthStore();
  const { setPosition } = useGeoStore();
  const [geoDetecting, setGeoDetecting] = useState(false);
  const [geoAddressLabel, setGeoAddressLabel] = useState("");
  const router = useRouter();

  const handleDetectAddress = () => {
    setGeoDetecting(true);
    requestGeolocation(
      (lat, lng, label) => {
        setPosition(lat, lng, label);
        if (label) {
          // Remplir le champ quartier avec le nom détecté
          const parts = label.split(",");
          setAddress((a) => ({
            ...a,
            quartier: parts[0]?.trim() ?? a.quartier,
          }));
          setGeoAddressLabel(label);
        }
        setGeoDetecting(false);
      },
      () => setGeoDetecting(false),
      () => {},
    );
  };
  const total = getTotalAmount();
  const storeEntries = Object.entries(cart);

  // Pré-remplir le téléphone depuis le profil utilisateur
  useEffect(() => {
    if (user && "phone" in user && user.phone && !address.phone) {
      setAddress((a) => ({ ...a, phone: user.phone as string }));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Redirection si non connecté
  useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/login?redirect=/checkout");
    }
  }, [isAuthenticated, router]);

  // Référence de commande unique (stable)
  useEffect(() => {
    const ts   = Date.now().toString().slice(-6);
    const rand = Math.floor(Math.random() * 1000).toString().padStart(3, "0");
    setOrderRef(`SAM-${ts}${rand}`);
  }, []);

  // Numéro de paiement selon la boutique principale du panier
  const mainStorePhone = storeEntries[0]?.[1]?.storePhone ?? DEFAULT_STORE_PHONE;
  const payPhone = mainStorePhone;

  const copyNumber = useCallback((num: string) => {
    navigator.clipboard.writeText(num.replace(/\s/g, "")).catch(() => {});
    setCopied(num);
    setTimeout(() => setCopied(null), 2000);
  }, []);

  const handleOrder = async () => {
    // Vérifier que le token est un vrai JWT (pas demo-token)
    const storedToken = (() => {
      try {
        const raw = localStorage.getItem("samba-auth");
        return JSON.parse(raw ?? "{}").state?.token ?? null;
      } catch { return null; }
    })();

    if (!storedToken || storedToken === "demo-token") {
      router.push("/login?redirect=/checkout&reason=session_expired");
      return;
    }

    setLoading(true);
    setOrderError("");
    try {
      const deliveryAddress = [
        address.adresse,
        address.quartier,
        address.complement,
      ].filter(Boolean).join(", ");

      let lastOrderId = "";
      let lastOrderNumber = "";
      for (const [storeId, storeData] of storeEntries) {
        const result = await ordersApi.create({
          storeId,
          items: storeData.items.map((i) => ({
            productId: i.productId,
            quantity:  i.quantity,
          })),
          paymentMethod:   payment,
          deliveryAddress,
          deliveryPhone:   address.phone,
          notes: payment !== "cod"
            ? `Paiement ${payment === "orange_money" ? "Orange Money" : "Wave"} — réf. ${orderRef}`
            : undefined,
        });
        const r = result as Record<string, unknown>;
        lastOrderId     = (r.id ?? r._id ?? lastOrderId) as string;
        lastOrderNumber = (r.orderNumber ?? lastOrderNumber) as string;
      }
      if (lastOrderNumber) setOrderRef(lastOrderNumber);
      if (lastOrderId)     setOrderId(lastOrderId);
      clearAll();
      setStep("success");
    } catch (err: unknown) {
      if (err instanceof SessionExpiredError) {
        router.push("/login?redirect=/checkout&reason=session_expired");
        return;
      }
      const msg = err instanceof Error ? err.message : "";
      const isNetwork = !msg || msg === "Failed to fetch" || msg.includes("fetch");
      if (isNetwork) {
        setOrderError("__NETWORK__");
      } else {
        setOrderError(msg || "Erreur lors de la commande. Réessayez.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Guard auth
  if (!isAuthenticated) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center">
        <div className="bg-white rounded-2xl shadow-xl p-10">
          <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Lock size={28} className="text-orange-500" />
          </div>
          <h2 className="text-xl font-black text-gray-900 mb-2">Connexion requise</h2>
          <p className="text-gray-500 text-sm mb-6">
            Vous devez être connecté pour passer une commande.
          </p>
          <Link href="/login?redirect=/checkout" className="btn-primary justify-center w-full py-3 block text-center">
            Se connecter
          </Link>
        </div>
      </div>
    );
  }

  // Écran succès
  if (step === "success") {
    const storeName = storeEntries[0]?.[1]?.storeName ?? "";
    return (
      <div className="max-w-lg mx-auto px-4 py-12 text-center">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
            <CheckCircle size={40} className="text-green-500" />
          </div>
          <h2 className="text-2xl font-black text-gray-900 mb-1">Commande enregistrée !</h2>
          <p className="text-[#1a5c38] font-bold text-lg mb-4">#{orderRef}</p>

          {payment !== "cod" ? (
            <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 mb-5 text-left">
              <p className="font-bold text-orange-800 text-sm mb-2">
                {payment === "orange_money" ? "🟠" : "🔵"} Finaliser votre paiement {payment === "orange_money" ? "Orange Money" : "Wave"}
              </p>
              <p className="text-xs text-orange-700 mb-3">
                Envoyez <strong>{total.toLocaleString()} FCFA</strong> au numéro de {storeName} :
              </p>
              <div className="flex items-center gap-2 bg-white rounded-lg px-3 py-2.5 border border-orange-200 mb-2">
                <span className="font-mono font-bold text-[#1a5c38] flex-1">{payPhone}</span>
                <button
                  onClick={() => copyNumber(payPhone)}
                  className="text-gray-400 hover:text-[#1a5c38] transition-colors"
                >
                  {copied === payPhone ? <CheckCircle size={15} className="text-green-500" /> : <Copy size={15} />}
                </button>
              </div>
              <p className="text-xs text-orange-600">
                Mentionnez la référence <strong className="font-mono">{orderRef}</strong> dans le message.
              </p>
              {mainStorePhone && (
                <a
                  href={`https://wa.me/${mainStorePhone.replace(/\s|\+/g, "")}?text=Bonjour, j'ai passé la commande ${orderRef} - paiement ${payment === "orange_money" ? "Orange Money" : "Wave"} de ${total.toLocaleString()} FCFA envoyé.`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 w-full flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white text-sm font-semibold py-2.5 rounded-xl transition-colors"
                >
                  <Smartphone size={15} />
                  Confirmer via WhatsApp
                </a>
              )}
            </div>
          ) : (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-5 text-left">
              <p className="text-sm text-green-700">
                <strong>Préparez {total.toLocaleString()} FCFA en espèces.</strong> Le livreur arrivera dans 15-30 minutes.
              </p>
            </div>
          )}

          <p className="text-gray-400 text-xs mb-5">
            La boutique confirmera votre commande après réception du paiement.
          </p>
          <div className="space-y-3">
            {orderId && (
              <Link
                href={`/orders/${orderId}`}
                className="w-full flex items-center justify-center gap-2 bg-[#1a5c38] hover:bg-[#154d2e] text-white font-bold py-3 rounded-xl transition-colors"
              >
                <Package size={16} />
                Suivre ma commande →
              </Link>
            )}
            <Link href="/stores" className="btn-primary justify-center w-full py-3 block text-center">
              Continuer mes achats
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      {/* En-tête */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => step !== "address" ? setStep(step === "confirm" ? "payment" : "address") : router.back()}
          className="text-gray-500 hover:text-[#1a5c38] transition-colors"
        >
          <ChevronLeft size={20} />
        </button>
        <h1 className="text-2xl font-black text-gray-900">Finaliser la commande</h1>
      </div>

      {/* Barre de progression */}
      <div className="flex items-center gap-2 mb-8">
        {(["address", "payment", "confirm"] as Step[]).map((s, i) => {
          const labels = ["Adresse", "Paiement", "Confirmer"];
          const current = ["address", "payment", "confirm"].indexOf(step);
          return (
            <div key={s} className="flex items-center gap-2 flex-1">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                i < current ? "bg-[#1a5c38] text-white" :
                i === current ? "bg-[#f97316] text-white" :
                "bg-gray-200 text-gray-500"
              }`}>
                {i < current ? "✓" : i + 1}
              </div>
              <span className={`text-xs font-medium hidden sm:block ${
                i === current ? "text-[#f97316]" : i < current ? "text-[#1a5c38]" : "text-gray-400"
              }`}>
                {labels[i]}
              </span>
              {i < 2 && <div className={`flex-1 h-0.5 ${i < current ? "bg-[#1a5c38]" : "bg-gray-200"}`} />}
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
        <div className="lg:col-span-2">

          {/* Étape 1 — Adresse */}
          {step === "address" && (
            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
              <h2 className="font-bold text-gray-900 text-lg mb-5 flex items-center gap-2">
                <MapPin size={18} className="text-[#1a5c38]" />
                Adresse de livraison
              </h2>

              {/* Bouton géolocalisation */}
              <button
                type="button"
                onClick={handleDetectAddress}
                disabled={geoDetecting}
                className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-[#1a5c38]/40 hover:border-[#1a5c38] text-[#1a5c38] font-semibold py-2.5 rounded-xl transition-all text-sm mb-4 disabled:opacity-60"
              >
                {geoDetecting
                  ? <><Loader2 size={15} className="animate-spin" /> Détection en cours…</>
                  : geoAddressLabel
                  ? <><LocateFixed size={15} className="text-green-600" /><span className="text-green-700">Position : {geoAddressLabel}</span></>
                  : <><Navigation size={15} /> Détecter ma position automatiquement</>
                }
              </button>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Quartier *</label>
                  <input
                    type="text" placeholder="ex: Keur Massar, Almadies..."
                    value={address.quartier}
                    onChange={(e) => setAddress({ ...address, quartier: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Adresse précise *</label>
                  <input
                    type="text" placeholder="Rue, numéro, point de repère..."
                    value={address.adresse}
                    onChange={(e) => setAddress({ ...address, adresse: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Complément (optionnel)</label>
                  <input
                    type="text" placeholder="Appartement, étage, code d'entrée..."
                    value={address.complement}
                    onChange={(e) => setAddress({ ...address, complement: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    <Phone size={14} className="inline mr-1" />
                    Téléphone de contact *
                  </label>
                  <input
                    type="tel" placeholder="+221 77 XXX XX XX"
                    value={address.phone}
                    onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] transition-all"
                  />
                </div>
                <button
                  onClick={() => setStep("payment")}
                  disabled={!address.quartier || !address.adresse || !address.phone}
                  className="w-full btn-primary justify-center py-3.5 font-bold disabled:opacity-50 mt-2"
                >
                  Continuer vers le paiement →
                </button>
              </div>
            </div>
          )}

          {/* Étape 2 — Paiement */}
          {step === "payment" && (
            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
              <h2 className="font-bold text-gray-900 text-lg mb-5 flex items-center gap-2">
                <Smartphone size={18} className="text-[#1a5c38]" />
                Mode de paiement
              </h2>
              <div className="space-y-3">
                {paymentMethods.map((m) => (
                  <label
                    key={m.id}
                    className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      payment === m.id ? m.active : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <input
                      type="radio" name="payment" value={m.id}
                      checked={payment === m.id}
                      onChange={() => setPayment(m.id)}
                      className="sr-only"
                    />
                    <span className="text-2xl">{m.emoji}</span>
                    <div className="flex-1">
                      <p className="font-bold text-gray-800 text-sm">{m.label}</p>
                      <p className="text-xs text-gray-500">{m.description}</p>
                    </div>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      payment === m.id ? "border-[#1a5c38] bg-[#1a5c38]" : "border-gray-300"
                    }`}>
                      {payment === m.id && <div className="w-2 h-2 bg-white rounded-full" />}
                    </div>
                  </label>
                ))}
              </div>

              {/* Instructions OM / Wave */}
              {payment !== "cod" && (
                <div className="mt-4 rounded-xl p-4 border border-dashed border-orange-200 bg-orange-50">
                  <p className="text-sm font-bold text-orange-800 mb-1">
                    {payment === "orange_money" ? "🟠 Comment payer via Orange Money" : "🔵 Comment payer via Wave"}
                  </p>
                  <ol className="text-xs text-orange-700 space-y-1 list-decimal list-inside mb-3">
                    <li>Notez le numéro et la référence ci-dessous</li>
                    <li>Envoyez <strong>{total.toLocaleString()} FCFA</strong> sur ce numéro</li>
                    <li>Mentionnez la référence dans le message</li>
                    <li>La boutique confirme votre commande dans les 5 minutes</li>
                  </ol>
                  <div className="bg-white rounded-lg px-3 py-2.5 border border-orange-200 flex items-center gap-2 mb-2">
                    <span className="font-mono font-bold text-[#1a5c38] flex-1">{payPhone}</span>
                    <button
                      onClick={() => copyNumber(payPhone)}
                      className="text-gray-400 hover:text-[#1a5c38] transition-colors flex items-center gap-1 text-xs"
                    >
                      {copied === payPhone
                        ? <><CheckCircle size={13} className="text-green-500" /> Copié</>
                        : <><Copy size={13} /> Copier</>
                      }
                    </button>
                  </div>
                  <p className="text-xs text-orange-600">
                    Référence : <span className="font-mono font-semibold">{orderRef}</span>
                  </p>
                </div>
              )}

              {payment === "cod" && (
                <div className="mt-4 bg-green-50 rounded-xl p-4 border border-green-200 flex items-start gap-2">
                  <Banknote size={18} className="text-green-600 mt-0.5 shrink-0" />
                  <p className="text-sm text-green-700">
                    Préparez exactement <strong>{total.toLocaleString()} FCFA</strong> en espèces à remettre au livreur.
                  </p>
                </div>
              )}

              <button
                onClick={() => setStep("confirm")}
                className="w-full btn-primary justify-center py-3.5 font-bold mt-5"
              >
                Continuer →
              </button>
            </div>
          )}

          {/* Étape 3 — Confirmation */}
          {step === "confirm" && (
            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
              <h2 className="font-bold text-gray-900 text-lg mb-5">Récapitulatif final</h2>

              <div className="mb-4 p-4 bg-gray-50 rounded-xl text-sm">
                <p className="font-semibold text-gray-700 mb-1 flex items-center gap-1">
                  <MapPin size={13} className="text-[#1a5c38]" /> Livraison à
                </p>
                <p className="text-gray-600">{address.adresse}, {address.quartier}</p>
                {address.complement && <p className="text-gray-400">{address.complement}</p>}
                <p className="text-gray-600 mt-0.5">{address.phone}</p>
              </div>

              <div className="mb-4 p-4 bg-gray-50 rounded-xl text-sm">
                <p className="font-semibold text-gray-700 mb-1">Mode de paiement</p>
                <p className="text-gray-600">
                  {paymentMethods.find((m) => m.id === payment)?.emoji}{" "}
                  {paymentMethods.find((m) => m.id === payment)?.label}
                </p>
                {payment !== "cod" && (
                  <p className="text-xs text-gray-400 mt-0.5">
                    Numéro : <span className="font-mono font-semibold">{payPhone}</span>
                    {" · "}Réf. <span className="font-mono font-semibold">{orderRef}</span>
                  </p>
                )}
              </div>

              {storeEntries.map(([storeId, storeData]) => (
                <div key={storeId} className="mb-3 text-sm">
                  <p className="font-semibold text-gray-800 mb-1">{storeData.storeName}</p>
                  {storeData.items.map((item) => (
                    <div key={item.productId} className="flex justify-between text-gray-500 mt-0.5 pl-2">
                      <span>{item.name} × {item.quantity}</span>
                      <span>{((item.discountPrice ?? item.price) * item.quantity).toLocaleString()} FCFA</span>
                    </div>
                  ))}
                  <div className="flex justify-between text-xs text-gray-400 pl-2 mt-0.5">
                    <span>Frais de livraison</span>
                    <span>+{storeData.deliveryFee.toLocaleString()} FCFA</span>
                  </div>
                </div>
              ))}

              <div className="h-px bg-gray-100 my-3" />
              <div className="flex justify-between font-black text-gray-900 text-lg">
                <span>Total</span>
                <span className="text-[#1a5c38]">{total.toLocaleString()} FCFA</span>
              </div>

              {payment !== "cod" && (
                <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2 text-xs text-amber-700">
                  <AlertCircle size={15} className="shrink-0 mt-0.5" />
                  <span>
                    Après avoir cliqué sur <strong>Passer la commande</strong>, envoyez{" "}
                    <strong>{total.toLocaleString()} FCFA</strong> au <strong className="font-mono">{payPhone}</strong>{" "}
                    en mentionnant la référence <strong className="font-mono">{orderRef}</strong>.
                  </span>
                </div>
              )}

              {orderError && orderError !== "__NETWORK__" && (
                <div className="mt-4 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3 flex items-center gap-2">
                  <AlertCircle size={15} className="shrink-0" />
                  {orderError}
                </div>
              )}

              {orderError === "__NETWORK__" && (
                <div className="mt-4 bg-red-50 border border-red-200 rounded-xl p-4 text-sm">
                  <div className="flex items-start gap-2 text-red-700 mb-3">
                    <AlertCircle size={16} className="shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">Serveur indisponible</p>
                      <p className="text-xs text-red-500 mt-0.5">
                        Impossible de transmettre votre commande pour le moment.
                      </p>
                    </div>
                  </div>
                  <a
                    href={`https://wa.me/${payPhone.replace(/\s|\+/g, "")}?text=Bonjour, je souhaite commander :%0A${storeEntries.map(([, s]) => s.items.map((i) => `- ${i.name} x${i.quantity}`).join("%0A")).join("%0A")}%0A%0ATotal : ${total.toLocaleString()} FCFA%0AAdresse : ${address.adresse}, ${address.quartier}%0ATél : ${address.phone}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-2 w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-2.5 rounded-xl transition-colors text-sm"
                  >
                    <Smartphone size={16} />
                    Commander via WhatsApp à la place
                  </a>
                </div>
              )}

              <button
                onClick={handleOrder}
                disabled={loading}
                className="w-full btn-primary justify-center py-4 text-base font-black mt-5 disabled:opacity-70"
              >
                {loading ? (
                  <><Loader2 size={18} className="animate-spin" /> Envoi en cours...</>
                ) : (
                  <><CheckCircle size={18} /> Passer la commande — {total.toLocaleString()} FCFA</>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Récap colonne droite */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm sticky top-20 text-sm">
            <h3 className="font-bold text-gray-900 mb-4">Votre panier</h3>
            <div className="space-y-3">
              {storeEntries.map(([storeId, storeData]) => (
                <div key={storeId}>
                  <p className="font-semibold text-gray-700 text-xs mb-1">{storeData.storeName}</p>
                  {storeData.items.map((item) => (
                    <div key={item.productId} className="flex justify-between text-gray-500 text-xs pl-2">
                      <span className="truncate">{item.name} ×{item.quantity}</span>
                      <span className="shrink-0 ml-2">
                        {((item.discountPrice ?? item.price) * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  ))}
                  <div className="flex justify-between text-xs text-gray-400 pl-2 mt-0.5">
                    <span>Livraison</span>
                    <span>+{storeData.deliveryFee.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="h-px bg-gray-100 my-3" />
            <div className="flex justify-between font-black text-[#1a5c38]">
              <span>Total</span>
              <span>{total.toLocaleString()} FCFA</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
