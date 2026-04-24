"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { mockCategories, mockProducts } from "@/lib/mock-data";

// Dédupliquer les catégories par nom et trouver la boutique + catégorie avec le plus de produits
function getTopCategories() {
  const seen = new Map<string, { storeId: string; catId: string; emoji: string; count: number }>();

  for (const cat of mockCategories) {
    const count = mockProducts.filter((p) => p.categoryId === cat.id).length;
    const existing = seen.get(cat.name);
    if (!existing || count > existing.count) {
      seen.set(cat.name, { storeId: cat.storeId, catId: cat.id, emoji: cat.emoji ?? "🛒", count });
    }
  }

  return Array.from(seen.entries())
    .map(([name, data]) => ({ name, ...data }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);
}

const topCategories = getTopCategories();

const BG_COLORS = [
  "from-red-50 to-orange-50 border-red-100",
  "from-green-50 to-emerald-50 border-green-100",
  "from-yellow-50 to-amber-50 border-yellow-100",
  "from-blue-50 to-sky-50 border-blue-100",
  "from-rose-50 to-pink-50 border-rose-100",
  "from-purple-50 to-violet-50 border-purple-100",
  "from-teal-50 to-cyan-50 border-teal-100",
  "from-orange-50 to-amber-50 border-orange-100",
];

export default function CategoriesSection() {
  return (
    <section id="produits" className="py-14 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="section-title text-2xl">PRODUITS / CATÉGORIES</h2>
            <p className="text-gray-500 text-sm mt-1">
              Cliquez sur une catégorie pour voir les produits disponibles
            </p>
          </div>
          <Link
            href="/stores"
            className="hidden sm:flex items-center gap-1 text-sm font-semibold text-[#1a5c38] hover:underline"
          >
            Voir toutes les boutiques <ChevronRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {topCategories.map((cat, i) => (
            <Link
              key={cat.name}
              href={`/stores/${cat.storeId}?cat=${cat.catId}`}
              className={`card border bg-gradient-to-br ${BG_COLORS[i % BG_COLORS.length]} p-5 flex flex-col items-center gap-3 group cursor-pointer text-center hover:shadow-md transition-all`}
            >
              <span className="text-4xl group-hover:scale-110 transition-transform">
                {cat.emoji}
              </span>
              <div>
                <p className="font-bold text-gray-800 text-sm">{cat.name}</p>
                <p className="text-xs text-gray-400 mt-0.5">{cat.count} produit{cat.count > 1 ? "s" : ""}</p>
              </div>
              <span className="flex items-center gap-1 text-xs font-semibold text-[#1a5c38] bg-white px-3 py-1 rounded-full shadow-sm group-hover:shadow-md transition-shadow">
                Voir le rayon
                <ChevronRight size={12} />
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-6 text-center sm:hidden">
          <Link
            href="/stores"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#1a5c38] hover:underline"
          >
            Voir toutes les boutiques <ChevronRight size={14} />
          </Link>
        </div>
      </div>
    </section>
  );
}
