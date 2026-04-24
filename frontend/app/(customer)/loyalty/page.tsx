"use client";

import { Star, Gift, Award, TrendingUp, ChevronRight, Lock } from "lucide-react";

const tiers = [
  { name: "Bronze",   min: 0,    max: 999,   color: "from-amber-600 to-amber-400",   perks: ["5% de réduction", "Livraison prioritaire"] },
  { name: "Argent",   min: 1000, max: 4999,  color: "from-gray-400 to-gray-300",     perks: ["10% de réduction", "Livraison gratuite 1×/semaine", "Accès aux ventes privées"] },
  { name: "Or",       min: 5000, max: 14999, color: "from-yellow-500 to-yellow-400", perks: ["15% de réduction", "Livraison gratuite illimitée", "Cadeau mensuel", "Support prioritaire"] },
  { name: "Platine",  min: 15000, max: null,  color: "from-violet-500 to-violet-400", perks: ["20% de réduction", "Livraison express offerte", "Conseiller dédié", "Invitation VIP"] },
];

const rewards = [
  { id: 1, name: "Réduction 500 FCFA",    points: 200,  emoji: "🎟️", available: true  },
  { id: 2, name: "Livraison offerte",      points: 300,  emoji: "🚚", available: true  },
  { id: 3, name: "Bon d'achat 2000 FCFA", points: 800,  emoji: "💳", available: false },
  { id: 4, name: "Pack cadeau surprise",   points: 1500, emoji: "🎁", available: false },
];

const history = [
  { desc: "Commande #SAM-28471", points: 225, date: "07 Avr", type: "gain" },
  { desc: "Réduction échangée",  points: -200, date: "06 Avr", type: "spend" },
  { desc: "Commande #SAM-28320", points: 35,  date: "06 Avr", type: "gain" },
  { desc: "Commande #SAM-28105", points: 84,  date: "05 Avr", type: "gain" },
];

const currentPoints = 465;
const currentTier = tiers[0];
const nextTier = tiers[1];
const progress = ((currentPoints - currentTier.min) / (nextTier.min - currentTier.min)) * 100;

export default function LoyaltyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-black text-gray-900 mb-7">Fidélité Samba</h1>

      {/* Carte de fidélité */}
      <div className={`bg-gradient-to-br ${currentTier.color} rounded-2xl p-6 text-white mb-6 shadow-lg relative overflow-hidden`}>
        <div className="absolute -right-8 -top-8 w-40 h-40 bg-white/10 rounded-full" />
        <div className="absolute -right-4 bottom-0 w-24 h-24 bg-white/10 rounded-full" />
        <div className="relative z-10">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-white/70 text-sm font-medium">Niveau actuel</p>
              <div className="flex items-center gap-2 mt-1">
                <Award size={24} />
                <h2 className="text-3xl font-black">{currentTier.name}</h2>
              </div>
            </div>
            <div className="text-right">
              <p className="text-white/70 text-sm">Mes points</p>
              <p className="text-4xl font-black">{currentPoints.toLocaleString()}</p>
            </div>
          </div>

          {/* Progression vers niveau suivant */}
          <div className="mt-5">
            <div className="flex justify-between text-sm mb-1.5">
              <span className="text-white/80">{currentPoints} pts</span>
              <span className="text-white/80">{nextTier.name} à {nextTier.min} pts</span>
            </div>
            <div className="h-2.5 bg-white/20 rounded-full overflow-hidden">
              <div className="h-full bg-white rounded-full transition-all" style={{ width: `${Math.min(progress, 100)}%` }} />
            </div>
            <p className="text-white/70 text-xs mt-1.5">
              Plus que {(nextTier.min - currentPoints).toLocaleString()} pts pour atteindre le niveau {nextTier.name}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Récompenses disponibles */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Gift size={16} className="text-[#f97316]" /> Récompenses
          </h2>
          <div className="space-y-3">
            {rewards.map((reward) => (
              <div key={reward.id} className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
                reward.available ? "border-[#1a5c38]/20 bg-[#1a5c38]/5 hover:bg-[#1a5c38]/10 cursor-pointer" : "border-gray-100 bg-gray-50 opacity-60"
              }`}>
                <span className="text-2xl">{reward.emoji}</span>
                <div className="flex-1">
                  <p className="font-semibold text-sm text-gray-800">{reward.name}</p>
                  <p className="text-xs text-gray-400">{reward.points} points requis</p>
                </div>
                {reward.available ? (
                  <button className="bg-[#1a5c38] text-white text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-[#144a2d] transition-colors">
                    Échanger
                  </button>
                ) : (
                  <Lock size={14} className="text-gray-300" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Historique des points */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <TrendingUp size={16} className="text-[#1a5c38]" /> Historique des points
          </h2>
          <div className="space-y-3">
            {history.map((h, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <div>
                  <p className="text-sm font-semibold text-gray-800">{h.desc}</p>
                  <p className="text-xs text-gray-400">{h.date}</p>
                </div>
                <span className={`font-black text-base ${h.type === "gain" ? "text-[#1a5c38]" : "text-red-500"}`}>
                  {h.type === "gain" ? "+" : ""}{h.points} pts
                </span>
              </div>
            ))}
          </div>
          <button className="mt-3 w-full text-sm text-[#1a5c38] font-medium hover:underline flex items-center justify-center gap-1">
            Voir tout l&apos;historique <ChevronRight size={13} />
          </button>
        </div>
      </div>

      {/* Niveaux */}
      <div className="mt-6 bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
        <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Star size={16} className="text-[#f97316]" /> Niveaux de fidélité
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {tiers.map((tier) => {
            const isCurrent = tier.name === currentTier.name;
            return (
              <div key={tier.name} className={`rounded-xl p-4 border-2 transition-all ${
                isCurrent ? "border-[#1a5c38] shadow-md" : "border-gray-100"
              }`}>
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${tier.color} flex items-center justify-center mb-2`}>
                  <Award size={18} className="text-white" />
                </div>
                <p className="font-bold text-gray-900 text-sm">{tier.name}</p>
                <p className="text-xs text-gray-400 mb-2">
                  {tier.min.toLocaleString()}{tier.max ? `–${tier.max.toLocaleString()}` : "+"} pts
                </p>
                <ul className="space-y-0.5">
                  {tier.perks.map((p) => (
                    <li key={p} className="text-xs text-gray-500 flex items-center gap-1">
                      <span className="w-1 h-1 bg-[#1a5c38] rounded-full shrink-0" />{p}
                    </li>
                  ))}
                </ul>
                {isCurrent && (
                  <span className="mt-2 inline-block bg-[#1a5c38] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    Votre niveau
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
