"use client";

import { use, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft, Star, ShoppingCart, Plus, Minus,
  Package, Truck, Shield, MessageCircle, Heart,
} from "lucide-react";
import { mockProducts, mockStores } from "@/lib/mock-data";
import { useCartStore } from "@/lib/cart-store";
import ProductCard from "@/components/store/ProductCard";

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string; productId: string }>;
}) {
  const { id: storeId, productId } = use(params);
  const [qty, setQty]         = useState(1);
  const [added, setAdded]     = useState(false);
  const [tab, setTab]         = useState<"desc" | "reviews">("desc");
  const [liked, setLiked]     = useState(false);

  const store   = mockStores.find((s) => s.id === storeId) || mockStores[0];
  const product = mockProducts.find((p) => p.id === productId) || mockProducts[4];
  const related = mockProducts
    .filter((p) => p.categoryId === product.categoryId && p.id !== product.id)
    .slice(0, 4);

  const { addItem } = useCartStore();
  const effectivePrice = product.discountPrice ?? product.price;
  const savings = product.discountPrice ? product.price - product.discountPrice : 0;

  const handleAddToCart = () => {
    addItem({
      productId: product.id, storeId: store.id, storeName: store.name,
      name: product.name, price: product.price, discountPrice: product.discountPrice,
      image: product.images[0], unit: product.unit, quantity: qty,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const mockReviews = [
    { author: "Aminata D.", rating: 5, text: "Produit excellent, très frais !", date: "il y a 2 jours" },
    { author: "Moussa K.",  rating: 4, text: "Bon rapport qualité/prix.",       date: "il y a 1 semaine" },
    { author: "Fatou N.",   rating: 5, text: "Je recommande vivement !",         date: "il y a 10 jours" },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-400 mb-6 flex-wrap">
        <Link href="/stores" className="hover:text-[#1a5c38] transition-colors">Boutiques</Link>
        <span>/</span>
        <Link href={`/stores/${storeId}`} className="hover:text-[#1a5c38] transition-colors truncate max-w-[120px]">
          {store.name}
        </Link>
        <span>/</span>
        <span className="text-gray-800 font-medium truncate">{product.name}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-10">
        {/* Image */}
        <div className="relative">
          <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl h-72 md:h-96 flex items-center justify-center text-8xl border border-gray-100">
            {product.categoryName?.includes("Fruit") || product.categoryName?.includes("Légume") ? "🥬"
              : product.categoryName?.includes("Boisson") ? "🧃"
              : product.categoryName?.includes("Lait")    ? "🥛"
              : product.categoryName?.includes("Viande")  ? "🥩"
              : product.categoryName?.includes("Boulangerie") ? "🍞"
              : "🛒"}
          </div>
          {product.discountPrice && (
            <span className="absolute top-4 left-4 bg-red-500 text-white text-xs font-black px-3 py-1 rounded-full">
              -{Math.round((savings / product.price) * 100)}% OFF
            </span>
          )}
          <button onClick={() => setLiked(!liked)}
            className={`absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center shadow-md transition-all ${liked ? "bg-red-500 text-white" : "bg-white text-gray-400 hover:text-red-400"}`}>
            <Heart size={18} className={liked ? "fill-white" : ""} />
          </button>
        </div>

        {/* Infos produit */}
        <div className="flex flex-col">
          <span className="text-xs font-bold text-[#1a5c38] bg-[#1a5c38]/10 px-3 py-1 rounded-full w-fit mb-3">
            {product.categoryName}
          </span>
          <h1 className="text-2xl font-black text-gray-900 leading-tight mb-3">{product.name}</h1>

          {/* Note */}
          <div className="flex items-center gap-2 mb-4">
            <div className="flex gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} size={14} className={i < Math.round(product.rating) ? "text-yellow-400 fill-yellow-400" : "text-gray-200 fill-gray-200"} />
              ))}
            </div>
            <span className="text-sm font-bold text-gray-700">{product.rating}</span>
            <span className="text-sm text-gray-400">({product.reviewCount} avis)</span>
          </div>

          {/* Prix */}
          <div className="flex items-baseline gap-3 mb-2">
            <span className="text-3xl font-black text-[#1a5c38]">
              {effectivePrice.toLocaleString()} FCFA
            </span>
            {product.discountPrice && (
              <span className="text-lg text-gray-400 line-through">
                {product.price.toLocaleString()} FCFA
              </span>
            )}
          </div>
          {savings > 0 && (
            <p className="text-sm text-green-600 font-semibold mb-2">
              Économie : {savings.toLocaleString()} FCFA
            </p>
          )}
          <p className="text-sm text-gray-400 mb-5">Prix par {product.unit}</p>

          {/* Stock */}
          <div className="flex items-center gap-2 mb-5">
            <div className={`w-2 h-2 rounded-full ${product.stock > 5 ? "bg-green-500" : product.stock > 0 ? "bg-orange-500" : "bg-red-500"}`} />
            <span className={`text-sm font-semibold ${product.stock > 5 ? "text-green-600" : product.stock > 0 ? "text-orange-600" : "text-red-600"}`}>
              {product.stock > 5 ? "En stock" : product.stock > 0 ? `${product.stock} restants` : "Épuisé"}
            </span>
          </div>

          {/* Quantité + Bouton ajout */}
          {product.stock > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-gray-700">Quantité :</span>
                <div className="flex items-center bg-gray-100 rounded-xl overflow-hidden">
                  <button onClick={() => setQty(Math.max(1, qty - 1))}
                    className="px-4 py-2.5 hover:bg-gray-200 transition-colors text-gray-700">
                    <Minus size={14} />
                  </button>
                  <span className="font-bold text-gray-900 px-4">{qty}</span>
                  <button onClick={() => setQty(Math.min(product.stock, qty + 1))}
                    className="px-4 py-2.5 hover:bg-gray-200 transition-colors text-gray-700">
                    <Plus size={14} />
                  </button>
                </div>
                <span className="text-sm text-gray-400">
                  = {(effectivePrice * qty).toLocaleString()} FCFA
                </span>
              </div>

              <button onClick={handleAddToCart}
                className={`w-full flex items-center justify-center gap-2 font-bold py-4 rounded-2xl text-base transition-all ${
                  added ? "bg-green-500 text-white scale-95" : "btn-primary"
                }`}>
                <ShoppingCart size={20} />
                {added ? "Ajouté au panier !" : "Ajouter au panier"}
              </button>

              <a href="https://wa.me/221760184186" target="_blank" rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-bold py-3.5 rounded-2xl text-sm transition-colors">
                <MessageCircle size={18} /> Commander via WhatsApp
              </a>
            </div>
          )}

          {/* Garanties */}
          <div className="grid grid-cols-3 gap-3 mt-6 pt-5 border-t border-gray-100">
            {[
              { icon: Truck,   label: "Livraison rapide" },
              { icon: Package, label: "Produit frais"    },
              { icon: Shield,  label: "Paiement sécurisé"},
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex flex-col items-center gap-1 text-center">
                <Icon size={18} className="text-[#1a5c38]" />
                <p className="text-xs text-gray-500 font-medium">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Onglets Description / Avis */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm mb-8 overflow-hidden">
        <div className="flex border-b border-gray-100">
          {(["desc","reviews"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`flex-1 py-3.5 text-sm font-bold transition-colors ${tab === t ? "text-[#1a5c38] border-b-2 border-[#1a5c38]" : "text-gray-500 hover:text-gray-700"}`}>
              {t === "desc" ? "Description" : `Avis clients (${mockReviews.length})`}
            </button>
          ))}
        </div>

        <div className="p-6">
          {tab === "desc" ? (
            <div className="text-gray-600 text-sm leading-relaxed space-y-3">
              <p>{product.description || `${product.name} — produit frais de qualité supérieure sélectionné par nos équipes.`}</p>
              <div className="grid grid-cols-2 gap-3 mt-4">
                {[
                  { label: "Unité",     value: product.unit },
                  { label: "Catégorie", value: product.categoryName || "—" },
                  { label: "Boutique",  value: store.name },
                  { label: "Stock",     value: `${product.stock} ${product.unit}` },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-gray-50 rounded-xl px-4 py-3">
                    <p className="text-xs text-gray-400 font-medium">{label}</p>
                    <p className="font-bold text-gray-800 text-sm mt-0.5">{value}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {mockReviews.map((r, i) => (
                <div key={i} className="flex gap-3 pb-4 border-b border-gray-50 last:border-0">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#1a5c38] to-[#2d7a4f] text-white flex items-center justify-center font-bold text-sm shrink-0">
                    {r.author.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-bold text-sm text-gray-800">{r.author}</p>
                      <div className="flex gap-0.5">
                        {Array.from({ length: r.rating }).map((_, j) => (
                          <Star key={j} size={11} className="text-yellow-400 fill-yellow-400" />
                        ))}
                      </div>
                      <span className="text-xs text-gray-400">{r.date}</span>
                    </div>
                    <p className="text-sm text-gray-600">{r.text}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Produits similaires */}
      {related.length > 0 && (
        <div>
          <h2 className="font-bold text-gray-900 text-lg mb-4">Produits similaires</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {related.map((p) => (
              <Link key={p.id} href={`/stores/${storeId}/products/${p.id}`} className="block">
                <ProductCard product={p} store={store} />
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
