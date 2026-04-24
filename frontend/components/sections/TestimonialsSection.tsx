"use client";

import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    id: 1,
    name: "Aminata D.",
    location: "Keur Massar",
    rating: 5,
    text: "Service exceptionnel ! Ma commande a été livrée en moins de 20 minutes. Les produits étaient frais et bien emballés. Je recommande vivement Samba Market !",
    avatar: "A",
    color: "bg-[#1a5c38]",
    date: "Il y a 2 jours",
  },
  {
    id: 2,
    name: "Moussa K.",
    location: "Almadies",
    rating: 5,
    text: "Très pratique pour les courses du quotidien. Le paiement via Wave est simple et rapide. Les prix sont compétitifs et la qualité est au rendez-vous.",
    avatar: "M",
    color: "bg-[#f97316]",
    date: "Il y a 1 semaine",
  },
  {
    id: 3,
    name: "Fatou N.",
    location: "Tivaouane Peulh",
    rating: 4,
    text: "Application facile à utiliser. La boutique ISB Samba Ba est super bien approvisionnée. Livraison ponctuelle et livreur très sympathique.",
    avatar: "F",
    color: "bg-purple-500",
    date: "Il y a 3 jours",
  },
  {
    id: 4,
    name: "Ibrahim S.",
    location: "Keur Massar",
    rating: 5,
    text: "Je commande chaque semaine chez Samba Ba. Le service est toujours impeccable. Le suivi de commande en temps réel est un vrai plus !",
    avatar: "I",
    color: "bg-blue-500",
    date: "Hier",
  },
];

export default function TestimonialsSection() {
  return (
    <section className="py-14 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <h2 className="section-title text-2xl">TÉMOIGNAGES</h2>
        <p className="text-center text-gray-500 text-sm mb-10">
          Ce que disent nos clients satisfaits
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="card border border-gray-100 p-6 relative"
            >
              <Quote
                size={30}
                className="absolute top-4 right-4 text-gray-100 fill-gray-100"
              />

              {/* Stars */}
              <div className="flex gap-0.5 mb-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={14}
                    className={
                      i < t.rating
                        ? "text-yellow-400 fill-yellow-400"
                        : "text-gray-200 fill-gray-200"
                    }
                  />
                ))}
              </div>

              <p className="text-gray-600 text-sm leading-relaxed mb-4">
                &ldquo;{t.text}&rdquo;
              </p>

              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-full ${t.color} text-white flex items-center justify-center font-bold text-sm`}
                >
                  {t.avatar}
                </div>
                <div>
                  <p className="font-bold text-gray-800 text-sm">{t.name}</p>
                  <p className="text-xs text-gray-400">
                    {t.location} · {t.date}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Note globale */}
        <div className="mt-10 text-center">
          <div className="inline-flex items-center gap-4 bg-gray-50 rounded-2xl px-8 py-5">
            <div className="text-center">
              <div className="text-4xl font-black text-[#1a5c38]">4.8</div>
              <div className="flex gap-0.5 justify-center mt-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={14}
                    className="text-yellow-400 fill-yellow-400"
                  />
                ))}
              </div>
            </div>
            <div className="w-px h-12 bg-gray-200" />
            <div className="text-left">
              <p className="font-bold text-gray-800">Note moyenne</p>
              <p className="text-sm text-gray-500">Basée sur 322 avis clients</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
