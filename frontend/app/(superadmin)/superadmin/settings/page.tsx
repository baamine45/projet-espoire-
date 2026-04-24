"use client";

import { useState } from "react";
import { Save, Percent, CreditCard, Globe, Bell } from "lucide-react";

export default function SuperAdminSettingsPage() {
  const [saved, setSaved] = useState(false);
  const [platform, setPlatform] = useState({
    name: "Samba Market",
    supportEmail: "support@sambamarket.sn",
    supportPhone: "+221 77 XXX XX XX",
    platformFee: 5,
    currency: "FCFA",
    defaultDeliveryFee: 500,
    maxDeliveryRadius: 10,
    minOrderAmount: 1500,
  });
  const [payments, setPayments] = useState({
    orangeMoney: true, wave: true, cod: true, bankCard: false,
  });
  const [maintenance, setMaintenance] = useState(false);
  const [registrations, setRegistrations] = useState(true);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Configuration plateforme</h1>
          <p className="text-gray-500 text-sm">Paramètres globaux de Samba Market</p>
        </div>
        <button onClick={handleSave} className="btn-primary py-2.5 px-5">
          <Save size={15} /> Enregistrer
        </button>
      </div>

      {saved && (
        <div className="mb-5 bg-green-50 border border-green-200 text-green-700 text-sm rounded-xl px-5 py-3 font-semibold">
          ✓ Configuration sauvegardée avec succès !
        </div>
      )}

      <div className="space-y-6">
        {/* Infos plateforme */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Globe size={16} className="text-[#f97316]" /> Informations plateforme
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: "Nom de la plateforme", key: "name", type: "text" },
              { label: "Email support",        key: "supportEmail", type: "email" },
              { label: "Téléphone support",    key: "supportPhone", type: "tel" },
              { label: "Devise",               key: "currency", type: "text" },
            ].map(({ label, key, type }) => (
              <div key={key}>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">{label}</label>
                <input type={type} value={platform[key as keyof typeof platform] as string}
                  onChange={(e) => setPlatform({ ...platform, [key]: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] transition-all" />
              </div>
            ))}
          </div>
        </div>

        {/* Frais & limites */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Percent size={16} className="text-[#f97316]" /> Frais & limites par défaut
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: "Commission plateforme (%)", key: "platformFee" },
              { label: "Frais livraison défaut (FCFA)", key: "defaultDeliveryFee" },
              { label: "Rayon max livraison (km)", key: "maxDeliveryRadius" },
              { label: "Commande min (FCFA)", key: "minOrderAmount" },
            ].map(({ label, key }) => (
              <div key={key}>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">{label}</label>
                <input type="number" min="0" value={platform[key as keyof typeof platform] as number}
                  onChange={(e) => setPlatform({ ...platform, [key]: Number(e.target.value) })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] transition-all" />
              </div>
            ))}
          </div>
        </div>

        {/* Méthodes de paiement */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <CreditCard size={16} className="text-[#f97316]" /> Méthodes de paiement actives
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { key: "orangeMoney", label: "Orange Money", emoji: "🟠" },
              { key: "wave",        label: "Wave",         emoji: "🔵" },
              { key: "cod",         label: "Cash (COD)",   emoji: "💵" },
              { key: "bankCard",    label: "Carte bancaire",emoji: "💳" },
            ].map(({ key, label, emoji }) => (
              <div key={key} className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all ${payments[key as keyof typeof payments] ? "border-[#1a5c38]/30 bg-[#1a5c38]/5" : "border-gray-100 bg-gray-50"}`}>
                <div className="flex items-center gap-2">
                  <span className="text-xl">{emoji}</span>
                  <p className="font-semibold text-sm text-gray-800">{label}</p>
                </div>
                <button onClick={() => setPayments({ ...payments, [key]: !payments[key as keyof typeof payments] })}
                  className={`w-11 h-6 rounded-full relative transition-colors ${payments[key as keyof typeof payments] ? "bg-[#1a5c38]" : "bg-gray-300"}`}>
                  <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${payments[key as keyof typeof payments] ? "left-6" : "left-1"}`} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Mode maintenance & inscriptions */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Bell size={16} className="text-[#f97316]" /> Contrôle d&apos;accès
          </h2>
          <div className="space-y-3">
            {[
              { key: "maintenance",  state: maintenance,  setter: setMaintenance,
                label: "Mode maintenance",    desc: "Ferme l'accès public à la plateforme", danger: true },
              { key: "registrations", state: registrations, setter: setRegistrations,
                label: "Nouvelles inscriptions", desc: "Autoriser les nouveaux comptes clients", danger: false },
            ].map(({ key, state, setter, label, desc, danger }) => (
              <div key={key} className={`flex items-center justify-between p-4 rounded-xl border-2 ${danger && state ? "border-red-200 bg-red-50" : "border-gray-100 bg-gray-50"}`}>
                <div>
                  <p className={`font-semibold text-sm ${danger && state ? "text-red-700" : "text-gray-800"}`}>{label}</p>
                  <p className="text-xs text-gray-400">{desc}</p>
                </div>
                <button onClick={() => setter(!state)}
                  className={`w-11 h-6 rounded-full relative transition-colors ${state ? (danger ? "bg-red-500" : "bg-[#1a5c38]") : "bg-gray-300"}`}>
                  <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${state ? "left-6" : "left-1"}`} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
