import { CheckCircle, Shield } from "lucide-react";

const methods = [
  {
    id: 1,
    name: "Orange Money",
    emoji: "🟠",
    description: "Paiement mobile rapide",
    color: "border-orange-200 hover:border-orange-400",
    badge: "bg-orange-50",
    popular: true,
  },
  {
    id: 2,
    name: "Wave",
    emoji: "🔵",
    description: "Transfert instantané",
    color: "border-blue-200 hover:border-blue-400",
    badge: "bg-blue-50",
    popular: false,
  },
  {
    id: 3,
    name: "Cash (Livraison)",
    emoji: "💵",
    description: "Paiement à la livraison",
    color: "border-green-200 hover:border-green-400",
    badge: "bg-green-50",
    popular: false,
  },
  {
    id: 4,
    name: "Paiement Global Samba",
    emoji: "🏦",
    description: "Compte Samba Balance",
    color: "border-[#1a5c38]/30 hover:border-[#1a5c38]",
    badge: "bg-[#1a5c38]/5",
    popular: false,
  },
  {
    id: 5,
    name: "Paiement Bank",
    emoji: "💳",
    description: "Carte bancaire sécurisée",
    color: "border-gray-200 hover:border-gray-400",
    badge: "bg-gray-50",
    popular: false,
  },
  {
    id: 6,
    name: "Paiement Global Samba",
    emoji: "🌍",
    description: "Partenaires Samba",
    color: "border-purple-200 hover:border-purple-400",
    badge: "bg-purple-50",
    popular: false,
  },
];

export default function PaymentSection() {
  return (
    <section className="py-14 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-8">
          <h2 className="section-title text-2xl">MODES DE PAIEMENT</h2>
          <p className="text-gray-500 text-sm mt-3">
            Choisissez votre méthode de paiement préférée — sécurisée et rapide
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 max-w-3xl mx-auto">
          {methods.map((method) => (
            <button
              key={method.id}
              className={`relative ${method.badge} border-2 ${method.color} rounded-xl p-5 flex flex-col items-center gap-2 text-center group transition-all hover:shadow-md cursor-pointer`}
            >
              {method.popular && (
                <span className="absolute -top-2 -right-2 bg-[#f97316] text-white text-[9px] font-bold px-2 py-0.5 rounded-full">
                  Populaire
                </span>
              )}
              <span className="text-3xl group-hover:scale-110 transition-transform">
                {method.emoji}
              </span>
              <div>
                <p className="font-bold text-gray-800 text-sm">{method.name}</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {method.description}
                </p>
              </div>
            </button>
          ))}
        </div>

        {/* Sécurité */}
        <div className="mt-8 flex items-center justify-center gap-6 flex-wrap">
          {[
            "Transactions sécurisées SSL",
            "Pas de stockage de données bancaires",
            "Conforme aux normes PCI DSS",
          ].map((item) => (
            <div
              key={item}
              className="flex items-center gap-2 text-sm text-gray-500"
            >
              <Shield size={14} className="text-[#1a5c38]" />
              {item}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
