import Link from "next/link";
import { MapPin, Phone, MessageCircle, Store } from "lucide-react";

const stores = [
  "Samba Ba — Keur Massar (pont, pharmacie)",
  "Samba Ba — Almadies 2",
  "Rahmatoulah — Keur Massar (gendarmerie)",
  "ISB Samba Ba — Tivaouane Peulh",
];

export default function Footer() {
  return (
    <footer className="bg-[#0f3d25] text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Logo & description */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
                <span className="text-white font-bold text-sm">S</span>
              </div>
              <div>
                <span className="font-bold text-white text-lg block leading-none">
                  SAMBA
                </span>
                <span className="text-[10px] text-white/50 font-medium uppercase tracking-widest">
                  MARKET
                </span>
              </div>
            </div>
            <p className="text-white/60 text-sm leading-relaxed">
              Votre plateforme de livraison de courses à domicile à Dakar.
              Rapide, fiable et accessible.
            </p>
            <div className="flex gap-3 mt-4">
              <a
                href="https://wa.me/221760184186"
                target="_blank"
                className="w-9 h-9 bg-green-500 rounded-full flex items-center justify-center hover:bg-green-400 transition-colors"
              >
                <MessageCircle size={16} />
              </a>
              <a
                href="tel:+221760184186"
                className="w-9 h-9 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors"
              >
                <Phone size={16} />
              </a>
            </div>
          </div>

          {/* Nos boutiques */}
          <div>
            <h4 className="font-bold text-white mb-4 flex items-center gap-2">
              <Store size={16} className="text-[#f97316]" />
              Nos Boutiques
            </h4>
            <ul className="space-y-2">
              {stores.map((store) => (
                <li key={store}>
                  <Link
                    href="/stores"
                    className="flex items-start gap-1.5 text-sm text-white/60 hover:text-white transition-colors"
                  >
                    <MapPin size={12} className="mt-0.5 shrink-0 text-[#f97316]" />
                    {store}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="font-bold text-white mb-4">Liens rapides</h4>
            <ul className="space-y-2">
              {[
                { label: "Accueil", href: "/" },
                { label: "Nos boutiques", href: "/stores" },
                { label: "Produits", href: "/products" },
                { label: "Mes commandes", href: "/orders" },
                { label: "Mon compte", href: "/account" },
                { label: "Programme fidélité", href: "/loyalty" },
              ].map(({ label, href }) => (
                <li key={label}>
                  <Link
                    href={href}
                    className="text-sm text-white/60 hover:text-white transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-bold text-white mb-4">Contact & Support</h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-sm text-white/60">
                <MessageCircle size={14} className="text-green-400 shrink-0" />
                WhatsApp : +221 XX XXX XX XX
              </li>
              <li className="flex items-center gap-2 text-sm text-white/60">
                <Phone size={14} className="text-blue-400 shrink-0" />
                Appel : +221 XX XXX XX XX
              </li>
              <li className="flex items-center gap-2 text-sm text-white/60">
                <MapPin size={14} className="text-[#f97316] shrink-0" />
                Dakar, Sénégal
              </li>
            </ul>

            {/* Paiements acceptés */}
            <div className="mt-5">
              <p className="text-xs text-white/40 mb-2 uppercase font-semibold tracking-wide">
                Paiements acceptés
              </p>
              <div className="flex gap-2 flex-wrap">
                {["🟠 Orange Money", "🔵 Wave", "💵 Cash"].map((m) => (
                  <span
                    key={m}
                    className="text-xs bg-white/10 px-2.5 py-1 rounded-full text-white/70"
                  >
                    {m}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-white/40">
            © 2024 Samba Market. Tous droits réservés.
          </p>
          <div className="flex gap-4">
            {["Contact", "Numéro", "WhatsApp"].map((item) => (
              <Link
                key={item}
                href="#"
                className="text-xs text-white/40 hover:text-white/70 transition-colors"
              >
                {item}
              </Link>
            ))}
          </div>
          <p className="text-xs text-white/30 text-center sm:text-right">
            Les appels téléphoniques sont enregistrés pour améliorer la qualité
            de service.
          </p>
        </div>
      </div>
    </footer>
  );
}
