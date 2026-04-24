"use client";

import { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { MapPin, Clock, Star, ChevronRight } from "lucide-react";
import { useStoresStore } from "@/lib/stores-store";

const BADGES = [
  { label: "Populaire", color: "bg-orange-100 text-orange-700" },
  { label: "Nouveau",   color: "bg-blue-100 text-blue-700"    },
  { label: "Top ⭐",    color: "bg-green-100 text-green-700"  },
];

export default function StoresSection() {
  const { stores, load } = useStoresStore();
  useEffect(() => { load(); }, [load]);

  return (
    <section id="boutiques" className="py-14 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <h2 className="section-title text-2xl">NOS BOUTIQUES</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-8">
          {stores.map((store, idx) => {
            const badge = BADGES[idx];
            return (
              <Link
                key={store.id}
                href={`/stores/${store.id}`}
                className="card cursor-pointer group border border-gray-100 hover:border-[#1a5c38]/30 hover:shadow-md transition-all overflow-hidden"
              >
                {/* Logo boutique */}
                <div className="h-36 relative overflow-hidden bg-white">
                  <Image
                    src="/store-logo.jpeg"
                    alt={store.name}
                    fill
                    className="object-cover"
                  />
                  {/* Badge (Populaire, Nouveau, Top) */}
                  {badge && (
                    <span className={`absolute top-2 right-2 text-xs font-bold px-2 py-0.5 rounded-full z-10 ${badge.color}`}>
                      {badge.label}
                    </span>
                  )}
                  {/* Statut ouvert/fermé */}
                  <span className={`absolute top-2 left-2 text-xs font-semibold px-2 py-0.5 rounded-full z-10 ${
                    store.isOpen ? "bg-green-400/90 text-green-900" : "bg-gray-500/80 text-white"
                  }`}>
                    {store.isOpen ? "Ouvert" : "Fermé"}
                  </span>
                </div>

                {/* Contenu */}
                <div className="p-4">
                  <h3 className="font-bold text-gray-900 text-sm leading-tight group-hover:text-[#1a5c38] transition-colors">
                    {store.name}
                  </h3>

                  {/* Localisation */}
                  <div className="flex items-start gap-1 mt-2">
                    <MapPin size={11} className="text-[#1a5c38] mt-0.5 shrink-0" />
                    <p className="text-xs text-gray-400 leading-tight line-clamp-2">{store.address}</p>
                  </div>

                  {/* Rating */}
                  <div className="flex items-center gap-1 mt-2">
                    <Star size={12} className="text-yellow-400 fill-yellow-400" />
                    <span className="text-xs font-bold text-gray-700">{store.rating}</span>
                    <span className="text-xs text-gray-400">({store.reviewCount} avis)</span>
                  </div>

                  {/* Livraison */}
                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <Clock size={11} className="text-gray-400" />
                      <span className="text-xs text-gray-500">{store.deliveryTime}</span>
                    </div>
                    <span className="text-xs font-semibold text-[#f97316]">
                      {store.deliveryFee.toLocaleString()} FCFA
                    </span>
                  </div>

                  {/* Bouton */}
                  <div className="mt-3 w-full flex items-center justify-center gap-1 bg-[#1a5c38] group-hover:bg-[#144a2d] text-white text-xs font-semibold py-2 rounded-lg transition-colors">
                    Voir le catalogue
                    <ChevronRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* CTA */}
        <div className="mt-8 text-center">
          <Link href="/stores"
            className="inline-flex items-center gap-2 border-2 border-[#1a5c38] text-[#1a5c38] hover:bg-[#1a5c38] hover:text-white px-6 py-2.5 rounded-full font-semibold transition-all text-sm">
            <MapPin size={16} />
            Voir toutes les boutiques
          </Link>
        </div>
      </div>
    </section>
  );
}
