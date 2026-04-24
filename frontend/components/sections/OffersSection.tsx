"use client";

import { useState } from "react";
import Link from "next/link";
import { Zap, MapPin, Tag, MessageCircle, ShoppingCart, Send, CheckCircle } from "lucide-react";

const offers = [
  {
    id: 1,
    title: "Pack Riz promo",
    description: "Sac 25kg + 5kg offert",
    discount: "-20%",
    emoji: "🌾",
    bg: "from-[#1a5c38] to-[#2d7a4f]",
    expires: "Expire dans 2 jours",
    whatsapp: "Bonjour, je souhaite profiter de la promo Pack Riz : Sac 25kg + 5kg offert (-20%)",
  },
  {
    id: 2,
    title: "Promo Boissons",
    description: "Pack 12 bouteilles",
    discount: "-15%",
    emoji: "🧃",
    bg: "from-[#f97316] to-[#f5a623]",
    expires: "Expire dans 5 jours",
    whatsapp: "Bonjour, je souhaite profiter de la promo Boissons : Pack 12 bouteilles (-15%)",
  },
];

export default function OffersSection() {
  const [form, setForm] = useState({ nom: "", telephone: "", quartier: "", produits: "" });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = [
      `*Commande rapide — Samba Market*`,
      `👤 ${form.nom}`,
      `📞 ${form.telephone}`,
      `📍 ${form.quartier}`,
      `🛒 ${form.produits}`,
    ].filter((l) => !l.endsWith(" ")).join("\n");
    window.open(`https://wa.me/221760184186?text=${encodeURIComponent(text)}`, "_blank");
    setSent(true);
    setTimeout(() => setSent(false), 4000);
  };

  return (
    <section id="offres" className="py-14 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">

          {/* ── Offres du moment ── */}
          <div>
            <h2 className="section-title text-left text-2xl">OFFRES DU MOMENT</h2>
            <div className="w-14 h-1 bg-[#f97316] rounded-full mt-2 mb-6" />

            <div className="space-y-4">
              {offers.map((offer) => (
                <a
                  key={offer.id}
                  href={`https://wa.me/221760184186?text=${encodeURIComponent(offer.whatsapp)}`}
                  target="_blank"
                  rel="noreferrer"
                  className={`relative bg-gradient-to-r ${offer.bg} rounded-xl p-5 text-white overflow-hidden group cursor-pointer hover:shadow-lg transition-all flex items-start justify-between`}
                >
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 text-6xl opacity-20 group-hover:opacity-30 transition-opacity select-none">
                    {offer.emoji}
                  </div>
                  <div className="relative z-10 flex-1">
                    <span className="bg-white/20 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                      {offer.discount}
                    </span>
                    <h3 className="font-bold text-xl mt-1">{offer.title}</h3>
                    <p className="text-white/80 text-sm">{offer.description}</p>
                    <div className="flex items-center justify-between mt-3">
                      <span className="text-white/60 text-xs">{offer.expires}</span>
                      <span className="bg-white/20 hover:bg-white/30 text-white text-xs font-semibold px-4 py-1.5 rounded-full transition-colors flex items-center gap-1">
                        <MessageCircle size={12} /> Profiter via WhatsApp
                      </span>
                    </div>
                  </div>
                </a>
              ))}
            </div>

            {/* Avantages */}
            <div className="mt-6 grid grid-cols-3 gap-3">
              {[
                { icon: Zap,   label: "Livraison rapide" },
                { icon: MapPin, label: "Proximité"        },
                { icon: Tag,   label: "Prix accessibles" },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex flex-col items-center gap-1.5 p-3 bg-gray-50 rounded-xl">
                  <Icon size={20} className="text-[#1a5c38]" />
                  <span className="text-xs font-medium text-gray-600 text-center">{label}</span>
                </div>
              ))}
            </div>

            {/* Raccourcis */}
            <div className="mt-5 grid grid-cols-2 gap-3">
              <a
                href="https://wa.me/221760184186"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white text-sm font-semibold px-4 py-3 rounded-xl transition-colors"
              >
                <MessageCircle size={16} /> Commander via WhatsApp
              </a>
              <Link
                href="/stores"
                className="flex items-center justify-center gap-2 bg-[#1a5c38] hover:bg-[#144a2d] text-white text-sm font-semibold px-4 py-3 rounded-xl transition-colors"
              >
                <ShoppingCart size={16} /> Voir les boutiques
              </Link>
            </div>
          </div>

          {/* ── Commande rapide ── */}
          <div>
            <h2 className="section-title text-left text-2xl">COMMANDE RAPIDE</h2>
            <div className="w-14 h-1 bg-[#f97316] rounded-full mt-2 mb-6" />

            <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100">
              {sent ? (
                <div className="py-10 text-center">
                  <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <CheckCircle size={28} className="text-green-500" />
                  </div>
                  <p className="font-bold text-gray-800 mb-1">WhatsApp ouvert !</p>
                  <p className="text-sm text-gray-500">Envoyez le message pour confirmer votre commande.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <p className="text-xs text-gray-500 mb-2">
                    Remplissez le formulaire — votre commande sera envoyée via WhatsApp
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text" placeholder="Votre nom *" required
                      value={form.nom}
                      onChange={(e) => setForm({ ...form, nom: e.target.value })}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] bg-white transition-all"
                    />
                    <input
                      type="tel" placeholder="Téléphone *" required
                      value={form.telephone}
                      onChange={(e) => setForm({ ...form, telephone: e.target.value })}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] bg-white transition-all"
                    />
                  </div>
                  <input
                    type="text" placeholder="Votre quartier *" required
                    value={form.quartier}
                    onChange={(e) => setForm({ ...form, quartier: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] bg-white transition-all"
                  />
                  <textarea
                    placeholder="Liste de produits (ex: 2 sacs riz 5kg, 6 bouteilles d'eau...) *"
                    required
                    value={form.produits}
                    onChange={(e) => setForm({ ...form, produits: e.target.value })}
                    rows={4}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] bg-white transition-all resize-none"
                  />
                  <button type="submit" className="w-full btn-primary justify-center py-3 text-base">
                    <Send size={16} />
                    Envoyer via WhatsApp
                  </button>
                  <p className="text-xs text-gray-400 text-center">
                    WhatsApp s&apos;ouvrira avec votre commande pré-remplie
                  </p>
                </form>
              )}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
