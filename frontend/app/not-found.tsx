import Link from "next/link";
import { Home, ShoppingBag, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a5c38] to-[#0f3d25] flex flex-col items-center justify-center px-4 text-center">
      {/* Logo */}
      <div className="flex items-center gap-2 mb-10">
        <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
          <span className="text-white font-bold">S</span>
        </div>
        <div>
          <span className="font-black text-white text-xl block leading-none">SAMBA</span>
          <span className="text-[10px] text-white/40 font-medium uppercase tracking-widest">MARKET</span>
        </div>
      </div>

      {/* 404 */}
      <div className="relative mb-6">
        <span className="text-[120px] font-black text-white/10 leading-none select-none">404</span>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-6xl">🛒</span>
        </div>
      </div>

      <h1 className="text-2xl font-black text-white mb-3">Page introuvable</h1>
      <p className="text-white/60 text-base max-w-sm mb-8 leading-relaxed">
        Oups ! Cette page n&apos;existe pas ou a été déplacée. Retournez sur la boutique pour continuer vos achats.
      </p>

      <div className="flex flex-col sm:flex-row gap-3">
        <Link href="/"
          className="flex items-center justify-center gap-2 bg-white text-[#1a5c38] font-bold px-6 py-3 rounded-full hover:bg-gray-100 transition-colors">
          <Home size={18} /> Accueil
        </Link>
        <Link href="/stores"
          className="flex items-center justify-center gap-2 bg-[#f97316] text-white font-bold px-6 py-3 rounded-full hover:bg-[#ea6c0a] transition-colors">
          <ShoppingBag size={18} /> Voir les boutiques
        </Link>
      </div>

      <p className="text-white/30 text-xs mt-10">
        © 2024 Samba Market · Livraison rapide à Dakar
      </p>
    </div>
  );
}
