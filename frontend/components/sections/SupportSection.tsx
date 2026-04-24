"use client";

import { useState } from "react";
import { Star, Send, MessageCircle, Phone, CheckCircle } from "lucide-react";

const STARS = [1, 2, 3, 4, 5];

export default function SupportSection() {
  const [form, setForm] = useState({
    nom: "", telephone: "", boutique: "", note: 0, message: "",
  });
  const [hover, setHover] = useState(0);
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.note) return;

    const stars = "⭐".repeat(form.note);
    const text = [
      `*Recommandation Samba Market*`,
      `👤 Nom : ${form.nom}`,
      `📞 Tél : ${form.telephone}`,
      form.boutique ? `🏪 Boutique : ${form.boutique}` : "",
      `${stars} Note : ${form.note}/5`,
      `💬 Avis : ${form.message}`,
    ]
      .filter(Boolean)
      .join("\n");

    window.open(
      `https://wa.me/221760184186?text=${encodeURIComponent(text)}`,
      "_blank"
    );
    setSent(true);
  };

  if (sent) {
    return (
      <section className="py-14 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-md mx-auto bg-white rounded-2xl border border-gray-100 shadow-sm p-10 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={32} className="text-green-500" />
            </div>
            <h3 className="text-xl font-black text-gray-900 mb-2">Merci pour votre avis !</h3>
            <p className="text-gray-500 text-sm mb-6">
              Votre recommandation a été envoyée. Elle nous aide à améliorer nos services.
            </p>
            <button
              onClick={() => { setSent(false); setForm({ nom: "", telephone: "", boutique: "", note: 0, message: "" }); }}
              className="btn-primary justify-center py-2.5 px-6"
            >
              Laisser un autre avis
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-14 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">

          {/* Info contact */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-[#1a5c38] rounded-xl flex items-center justify-center">
                <Star size={24} className="text-white fill-white" />
              </div>
              <h2 className="text-2xl font-black text-gray-900">
                RECOMMANDATIONS
              </h2>
            </div>

            <p className="text-gray-500 leading-relaxed mb-6">
              Partagez votre expérience avec Samba Market ! Vos avis nous aident
              à améliorer nos services et à mieux vous servir au quotidien.
            </p>

            <div className="space-y-3">
              <a
                href="https://wa.me/221760184186"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-xl hover:bg-green-100 transition-colors group"
              >
                <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center shrink-0">
                  <MessageCircle size={18} className="text-white" />
                </div>
                <div>
                  <p className="font-bold text-gray-800 text-sm">WhatsApp</p>
                  <p className="text-xs text-gray-500">Envoyez-nous un message directement</p>
                </div>
                <span className="ml-auto text-green-600 text-xs font-bold">+221 76 018 41 86</span>
              </a>

              <a
                href="tel:+221760184186"
                className="flex items-center gap-3 p-4 bg-blue-50 border border-blue-200 rounded-xl hover:bg-blue-100 transition-colors group"
              >
                <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center shrink-0">
                  <Phone size={18} className="text-white" />
                </div>
                <div>
                  <p className="font-bold text-gray-800 text-sm">Appel direct</p>
                  <p className="text-xs text-gray-500">Lun — Sam, 8h — 20h</p>
                </div>
                <span className="ml-auto text-blue-600 text-xs font-bold">+221 76 018 41 86</span>
              </a>
            </div>

            {/* Stats avis */}
            <div className="mt-6 bg-white rounded-xl border border-gray-100 p-4">
              <p className="font-bold text-gray-800 text-sm mb-3">Ce que disent nos clients</p>
              <div className="space-y-2">
                {[
                  { label: "Qualité des produits", pct: 92 },
                  { label: "Rapidité de livraison", pct: 88 },
                  { label: "Service client",        pct: 95 },
                ].map(({ label, pct }) => (
                  <div key={label}>
                    <div className="flex justify-between text-xs text-gray-600 mb-1">
                      <span>{label}</span>
                      <span className="font-semibold text-[#1a5c38]">{pct}%</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#1a5c38] rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Formulaire recommandation */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            <h3 className="font-bold text-gray-900 text-lg mb-1">Donnez votre avis</h3>
            <p className="text-gray-400 text-xs mb-5">Votre recommandation sera envoyée via WhatsApp</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Votre nom *"
                  required
                  value={form.nom}
                  onChange={(e) => setForm({ ...form, nom: e.target.value })}
                  className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] transition-all"
                />
                <input
                  type="tel"
                  placeholder="Téléphone"
                  value={form.telephone}
                  onChange={(e) => setForm({ ...form, telephone: e.target.value })}
                  className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] transition-all"
                />
              </div>

              <select
                value={form.boutique}
                onChange={(e) => setForm({ ...form, boutique: e.target.value })}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-600 focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] transition-all bg-white"
              >
                <option value="">Quelle boutique ? (optionnel)</option>
                <option>Samba Ba — Pont Pharmacie</option>
                <option>Samba Ba — Almadies 2</option>
                <option>Rahmatoulah</option>
                <option>ISB Samba Ba</option>
                <option>Toutes les boutiques</option>
              </select>

              {/* Étoiles */}
              <div>
                <p className="text-sm font-semibold text-gray-700 mb-2">Note *</p>
                <div className="flex items-center gap-1">
                  {STARS.map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setForm({ ...form, note: star })}
                      onMouseEnter={() => setHover(star)}
                      onMouseLeave={() => setHover(0)}
                      className="transition-transform hover:scale-110"
                    >
                      <Star
                        size={28}
                        className={`transition-colors ${
                          star <= (hover || form.note)
                            ? "text-yellow-400 fill-yellow-400"
                            : "text-gray-200 fill-gray-200"
                        }`}
                      />
                    </button>
                  ))}
                  {form.note > 0 && (
                    <span className="ml-2 text-sm font-bold text-[#1a5c38]">
                      {["", "Mauvais", "Moyen", "Bien", "Très bien", "Excellent !"][form.note]}
                    </span>
                  )}
                </div>
                {!form.note && (
                  <p className="text-xs text-gray-400 mt-1">Cliquez sur une étoile pour noter</p>
                )}
              </div>

              <textarea
                placeholder="Partagez votre expérience... (optionnel)"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                rows={3}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] transition-all resize-none"
              />

              <button
                type="submit"
                disabled={!form.nom || !form.note}
                className="w-full btn-primary justify-center py-3 disabled:opacity-50"
              >
                <Send size={16} />
                Envoyer ma recommandation
              </button>
            </form>
          </div>

        </div>
      </div>
    </section>
  );
}
