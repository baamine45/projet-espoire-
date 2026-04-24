"use client";

import Link from "next/link";
import { CheckCircle, Clock, Truck, Package } from "lucide-react";

const steps = [
  { label: "pending", icon: Package, done: true },
  { label: "preparing", icon: Clock, done: true },
  { label: "delivery", icon: Truck, done: true, active: true },
  { label: "livré", icon: CheckCircle, done: false },
];

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#1a5c38] via-[#1e6b42] to-[#2d7a4f] text-white">
      {/* Motif de fond */}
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

      {/* Cercles décoratifs */}
      <div className="absolute -top-20 -right-20 w-80 h-80 bg-white/5 rounded-full" />
      <div className="absolute -bottom-10 -left-10 w-60 h-60 bg-white/5 rounded-full" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 md:py-24">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Texte principal */}
          <div className="animate-fade-in-up">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black leading-tight mb-4">
              Vos courses,{" "}
              <span className="text-[#f5a623]">livrées</span>{" "}
              rapidement
            </h1>

            <p className="text-white/80 text-lg mb-8 max-w-md leading-relaxed">
              Commandez dans vos boutiques préférées de Keur Massar et des
              Almadies. Livraison rapide, paiement mobile ou à la livraison.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link href="/stores" className="btn-primary text-base px-6 py-3">
                Commander maintenant
              </Link>
              <Link
                href="/stores"
                className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white px-6 py-3 rounded-full font-semibold transition-all text-base backdrop-blur-sm"
              >
                Voir les boutiques
              </Link>
            </div>

            {/* Stats */}
            <div className="mt-10 grid grid-cols-2 gap-4">
              {[
                { value: "20min", label: "Livraison moy." },
                { value: "500+", label: "Produits" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center border border-white/10"
                >
                  <div className="text-2xl font-black text-[#f5a623]">
                    {stat.value}
                  </div>
                  <div className="text-xs text-white/70 mt-0.5">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Carte commande en cours */}
          <div className="flex justify-center md:justify-end">
            <div className="w-full max-w-sm">
              {/* Card livraison en cours */}
              <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
                {/* Header de la carte */}
                <div className="bg-gradient-to-r from-[#1a5c38] to-[#2d7a4f] p-4 flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                    <Truck size={20} className="text-white" />
                  </div>
                  <div>
                    <p className="text-white font-bold text-sm">
                      Commande #SAM-2847
                    </p>
                    <p className="text-white/70 text-xs">Samba Ba — K. Massar</p>
                  </div>
                  <span className="ml-auto bg-green-400 text-green-900 text-xs font-bold px-2 py-0.5 rounded-full">
                    En route
                  </span>
                </div>

                {/* Progression */}
                <div className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    {steps.map((step, i) => (
                      <div key={step.label} className="flex items-center">
                        <div className="flex flex-col items-center gap-1">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                              step.active
                                ? "bg-[#f97316] text-white ring-4 ring-orange-100"
                                : step.done
                                ? "bg-[#1a5c38] text-white"
                                : "bg-gray-100 text-gray-400"
                            }`}
                          >
                            <step.icon size={14} />
                          </div>
                          <span
                            className={`text-[9px] font-medium ${
                              step.active
                                ? "text-[#f97316]"
                                : step.done
                                ? "text-[#1a5c38]"
                                : "text-gray-400"
                            }`}
                          >
                            {step.label}
                          </span>
                        </div>
                        {i < steps.length - 1 && (
                          <div
                            className={`h-0.5 w-8 mx-1 mb-4 transition-all ${
                              step.done ? "bg-[#1a5c38]" : "bg-gray-200"
                            }`}
                          />
                        )}
                      </div>
                    ))}
                  </div>

                  {/* ETA */}
                  <div className="bg-orange-50 rounded-xl p-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Clock size={16} className="text-[#f97316]" />
                      <span className="text-sm font-medium text-gray-700">
                        ETA : Arrivée
                      </span>
                    </div>
                    <span className="font-black text-[#f97316] text-lg">
                      20 min
                    </span>
                  </div>
                </div>

                {/* Panier résumé */}
                <div className="px-4 pb-4 space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-500">Samba Ba (K. Massar)</span>
                    <span className="font-semibold text-[#1a5c38]">
                      12.500 FCFA
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-500">Rahmatoulah</span>
                    <span className="font-semibold text-[#1a5c38]">
                      5.000 FCFA
                    </span>
                  </div>
                  <div className="h-px bg-gray-100" />
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-gray-800">Total</span>
                    <span className="font-black text-[#1a5c38] text-lg">
                      17.500 FCFA
                    </span>
                  </div>
                </div>
              </div>

              {/* Badge Orange Money / Wave */}
              <div className="mt-4 flex gap-2 justify-center">
                {["Orange Money", "Wave", "COD"].map((method) => (
                  <span
                    key={method}
                    className="bg-white/15 backdrop-blur-sm border border-white/20 text-white text-xs font-medium px-3 py-1.5 rounded-full"
                  >
                    {method}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
