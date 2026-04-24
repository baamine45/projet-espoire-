"use client";

import { useState } from "react";
import { Save, Clock, MapPin, Truck, Bell, Store } from "lucide-react";

const days = ["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi","Dimanche"];
const dayKeys = ["monday","tuesday","wednesday","thursday","friday","saturday","sunday"];

export default function AdminSettingsPage() {
  const [saved, setSaved] = useState(false);
  const [store, setStore] = useState({
    name: "Supérette Samba Ba",
    phone: "+221 77 171 07 49 ",
    email: "sambaba@gmail.com",
    address: "À côté du pont, devant la pharmacie, Keur Massar",
    deliveryFee: 500,
    deliveryRadius: 5,
    minOrder: 2000,
    isOpen: true,
  });

  const [hours, setHours] = useState<Record<string, { open: string; close: string; closed: boolean }>>(
    Object.fromEntries(dayKeys.map((d) => [d, { open: "07:00", close: "21:00", closed: false }]))
  );

  const [notifications, setNotifications] = useState({
    newOrder: true, orderReady: true, lowStock: true, dailySummary: false,
  });

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Paramètres de la boutique</h1>
          <p className="text-gray-500 text-sm">Configurez votre boutique et vos préférences</p>
        </div>
        <button onClick={handleSave}
          className="btn-primary py-2.5 px-5">
          <Save size={15} /> Enregistrer
        </button>
      </div>

      {saved && (
        <div className="mb-5 bg-green-50 border border-green-200 text-green-700 text-sm rounded-xl px-5 py-3 font-semibold">
          ✓ Paramètres enregistrés avec succès !
        </div>
      )}

      <div className="space-y-6">
        {/* Informations générales */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Store size={16} className="text-[#1a5c38]" /> Informations générales
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: "Nom de la boutique", key: "name", type: "text" },
              { label: "Téléphone",          key: "phone", type: "tel" },
              { label: "Email",              key: "email", type: "email" },
            ].map(({ label, key, type }) => (
              <div key={key} className={key === "name" ? "sm:col-span-2" : ""}>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">{label}</label>
                <input type={type} value={store[key as keyof typeof store] as string}
                  onChange={(e) => setStore({ ...store, [key]: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] transition-all" />
              </div>
            ))}
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-gray-500 mb-1.5">Adresse</label>
              <textarea value={store.address}
                onChange={(e) => setStore({ ...store, address: e.target.value })}
                rows={2} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] transition-all resize-none" />
            </div>
          </div>

          {/* Statut ouverture */}
          <div className="flex items-center justify-between mt-4 p-4 bg-gray-50 rounded-xl">
            <div>
              <p className="font-semibold text-sm text-gray-800">Boutique ouverte</p>
              <p className="text-xs text-gray-400">Activez pour accepter les commandes</p>
            </div>
            <button onClick={() => setStore({ ...store, isOpen: !store.isOpen })}
              className={`w-12 h-6 rounded-full relative transition-colors ${store.isOpen ? "bg-[#1a5c38]" : "bg-gray-300"}`}>
              <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${store.isOpen ? "left-7" : "left-1"}`} />
            </button>
          </div>
        </div>

        {/* Livraison */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Truck size={16} className="text-[#1a5c38]" /> Livraison
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: "Frais de livraison (FCFA)", key: "deliveryFee" },
              { label: "Rayon de livraison (km)",   key: "deliveryRadius" },
              { label: "Commande minimum (FCFA)",   key: "minOrder" },
            ].map(({ label, key }) => (
              <div key={key}>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">{label}</label>
                <input type="number" min="0" value={store[key as keyof typeof store] as number}
                  onChange={(e) => setStore({ ...store, [key]: Number(e.target.value) })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] transition-all" />
              </div>
            ))}
          </div>
        </div>

        {/* Horaires */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Clock size={16} className="text-[#1a5c38]" /> Horaires d&apos;ouverture
          </h2>
          <div className="space-y-3">
            {dayKeys.map((key, i) => (
              <div key={key} className="flex items-center gap-3">
                <span className="w-24 text-sm font-medium text-gray-700 shrink-0">{days[i]}</span>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={!hours[key].closed}
                    onChange={(e) => setHours({ ...hours, [key]: { ...hours[key], closed: !e.target.checked } })}
                    className="w-4 h-4 accent-[#1a5c38]" />
                  <span className="text-xs text-gray-500">Ouvert</span>
                </label>
                {!hours[key].closed && (
                  <div className="flex items-center gap-2 flex-1">
                    <input type="time" value={hours[key].open}
                      onChange={(e) => setHours({ ...hours, [key]: { ...hours[key], open: e.target.value } })}
                      className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30" />
                    <span className="text-gray-400 text-sm">→</span>
                    <input type="time" value={hours[key].close}
                      onChange={(e) => setHours({ ...hours, [key]: { ...hours[key], close: e.target.value } })}
                      className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30" />
                  </div>
                )}
                {hours[key].closed && <span className="text-xs text-gray-400 italic">Fermé</span>}
              </div>
            ))}
          </div>
        </div>

        {/* Notifications */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Bell size={16} className="text-[#1a5c38]" /> Notifications admin
          </h2>
          <div className="space-y-3">
            {[
              { key: "newOrder",      label: "Nouvelle commande reçue",    desc: "Alertes en temps réel"      },
              { key: "orderReady",    label: "Commande prête à livrer",    desc: "Notification au livreur"    },
              { key: "lowStock",      label: "Stock faible (< 5 unités)",  desc: "Rappel de réapprovisionnement" },
              { key: "dailySummary",  label: "Résumé quotidien",           desc: "Rapport de fin de journée"  },
            ].map(({ key, label, desc }) => (
              <div key={key} className="flex items-center justify-between p-3.5 bg-gray-50 rounded-xl">
                <div>
                  <p className="font-semibold text-sm text-gray-800">{label}</p>
                  <p className="text-xs text-gray-400">{desc}</p>
                </div>
                <button
                  onClick={() => setNotifications({ ...notifications, [key]: !notifications[key as keyof typeof notifications] })}
                  className={`w-11 h-6 rounded-full relative transition-colors ${notifications[key as keyof typeof notifications] ? "bg-[#1a5c38]" : "bg-gray-300"}`}>
                  <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${notifications[key as keyof typeof notifications] ? "left-6" : "left-1"}`} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
