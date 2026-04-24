import Link from "next/link";
import { MessageCircle, ShoppingCart } from "lucide-react";

export default function CTAFinalSection() {
  return (
    <section className="py-16 bg-gradient-to-br from-[#1a5c38] via-[#1e6b42] to-[#2d7a4f] relative overflow-hidden">
      {/* Motif décoratif */}
      <div className="absolute inset-0 opacity-5">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle at 2px 2px, white 1px, transparent 0)",
            backgroundSize: "40px 40px",
          }}
        />
      </div>
      <div className="absolute -top-20 -right-20 w-80 h-80 bg-white/5 rounded-full" />
      <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-white/5 rounded-full" />

      <div className="relative max-w-3xl mx-auto px-4 sm:px-6 text-center text-white">
        <span className="inline-block bg-white/15 backdrop-blur-sm rounded-full px-4 py-1.5 text-sm font-medium mb-5">
          Livraison en 20 min en moyenne
        </span>

        <h2 className="text-4xl md:text-5xl font-black leading-tight mb-4">
          Commandez{" "}
          <span className="text-[#f5a623]">maintenant</span>
        </h2>

        <p className="text-white/75 text-lg mb-8 max-w-lg mx-auto">
          Vos courses livrées rapidement depuis vos boutiques préférées de
          Dakar. Paiement mobile ou à la livraison.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a
            href="https://wa.me/221760184186"
            target="_blank"
            className="inline-flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-bold px-8 py-4 rounded-full transition-all hover:-translate-y-0.5 hover:shadow-lg text-base"
          >
            <MessageCircle size={20} />
            Commander via WhatsApp
          </a>
          <Link
            href="/stores"
            className="inline-flex items-center justify-center gap-2 bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold px-8 py-4 rounded-full transition-all hover:-translate-y-0.5 hover:shadow-lg text-base"
          >
            <ShoppingCart size={20} />
            Voir les boutiques
          </Link>
        </div>

        {/* Garanties */}
        <div className="mt-10 flex flex-wrap justify-center gap-6 text-sm text-white/60">
          {[
            "Livraison rapide garantie",
            "Produits frais",
            "Paiement sécurisé",
          ].map((item) => (
            <span key={item} className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-[#f5a623] rounded-full" />
              {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
