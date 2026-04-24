"use client";

import Link from "next/link";
import { ShoppingCart, Trash2, Plus, Minus, ArrowRight, Store, ChevronLeft } from "lucide-react";
import { useCartStore } from "@/lib/cart-store";

export default function CartPage() {
  const { cart, removeItem, updateQuantity, clearStore, getTotalAmount } = useCartStore();
  const storeEntries = Object.entries(cart);
  const total = getTotalAmount();

  if (storeEntries.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-5">
          <ShoppingCart size={40} className="text-gray-300" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Panier vide</h2>
        <p className="text-gray-400 mb-6">
          Ajoutez des produits depuis vos boutiques préférées
        </p>
        <Link href="/stores" className="btn-primary justify-center px-8 py-3">
          Voir les boutiques
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* En-tête */}
      <div className="flex items-center gap-3 mb-7">
        <Link href="/stores" className="text-gray-500 hover:text-[#1a5c38] transition-colors">
          <ChevronLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-black text-gray-900">Mon Panier Samba</h1>
          <p className="text-sm text-gray-500">
            {storeEntries.length} boutique{storeEntries.length > 1 ? "s" : ""}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
        {/* Articles par boutique */}
        <div className="lg:col-span-2 space-y-5">
          {storeEntries.map(([storeId, storeData]) => {
            const storeItemsTotal = storeData.items.reduce(
              (s, i) => s + (i.discountPrice ?? i.price) * i.quantity, 0
            );

            return (
              <div key={storeId} className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
                {/* Header de la boutique */}
                <div className="flex items-center justify-between px-5 py-4 bg-gray-50 border-b border-gray-100">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-[#1a5c38] rounded-lg flex items-center justify-center">
                      <Store size={15} className="text-white" />
                    </div>
                    <div>
                      <p className="font-bold text-gray-800 text-sm">{storeData.storeName}</p>
                      <p className="text-xs text-gray-400">
                        {storeData.items.length} article{storeData.items.length > 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => clearStore(storeId)}
                    className="text-xs text-red-400 hover:text-red-600 font-medium transition-colors"
                  >
                    Vider
                  </button>
                </div>

                {/* Liste des articles */}
                <div className="divide-y divide-gray-50">
                  {storeData.items.map((item) => {
                    const price = item.discountPrice ?? item.price;
                    return (
                      <div key={item.productId} className="flex items-center gap-4 px-5 py-4">
                        {/* Image */}
                        <div className="w-14 h-14 bg-gray-100 rounded-xl flex items-center justify-center shrink-0 text-2xl">
                          🛒
                        </div>

                        {/* Infos produit */}
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-gray-800 text-sm truncate">{item.name}</p>
                          <p className="text-xs text-gray-400 mt-0.5">
                            {price.toLocaleString()} FCFA / {item.unit}
                            {item.discountPrice && (
                              <span className="ml-1 line-through text-gray-300">
                                {item.price.toLocaleString()}
                              </span>
                            )}
                          </p>
                        </div>

                        {/* Quantité */}
                        <div className="flex items-center gap-1 bg-gray-100 rounded-xl overflow-hidden shrink-0">
                          <button
                            onClick={() => updateQuantity(item.productId, storeId, item.quantity - 1)}
                            className="p-2 hover:bg-gray-200 transition-colors text-gray-600"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="font-bold text-sm w-6 text-center">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.productId, storeId, item.quantity + 1)}
                            className="p-2 hover:bg-gray-200 transition-colors text-gray-600"
                          >
                            <Plus size={12} />
                          </button>
                        </div>

                        {/* Total article */}
                        <div className="text-right shrink-0">
                          <p className="font-bold text-[#1a5c38] text-sm">
                            {(price * item.quantity).toLocaleString()} FCFA
                          </p>
                        </div>

                        {/* Supprimer */}
                        <button
                          onClick={() => removeItem(item.productId, storeId)}
                          className="text-gray-300 hover:text-red-500 transition-colors shrink-0"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Sous-total boutique */}
                <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-sm">
                  <span className="text-gray-500">
                    Sous-total + livraison ({storeData.deliveryFee.toLocaleString()} FCFA)
                  </span>
                  <span className="font-bold text-gray-800">
                    {(storeItemsTotal + storeData.deliveryFee).toLocaleString()} FCFA
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Récapitulatif */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm sticky top-20">
            <h2 className="font-bold text-gray-900 text-base mb-4">Récapitulatif</h2>

            <div className="space-y-3 text-sm">
              {storeEntries.map(([storeId, storeData]) => {
                const t = storeData.items.reduce(
                  (s, i) => s + (i.discountPrice ?? i.price) * i.quantity, 0
                );
                return (
                  <div key={storeId} className="flex justify-between text-gray-600">
                    <span className="truncate max-w-[140px]">{storeData.storeName}</span>
                    <span className="font-semibold">{t.toLocaleString()} FCFA</span>
                  </div>
                );
              })}

              <div className="flex justify-between text-gray-500">
                <span>Frais de livraison</span>
                <span>
                  {storeEntries.reduce((s, [, d]) => s + d.deliveryFee, 0).toLocaleString()} FCFA
                </span>
              </div>

              <div className="h-px bg-gray-100" />

              <div className="flex justify-between items-center">
                <span className="font-bold text-gray-900">Total</span>
                <span className="font-black text-[#1a5c38] text-xl">
                  {total.toLocaleString()} FCFA
                </span>
              </div>
            </div>

            <Link
              href="/checkout"
              className="mt-5 w-full btn-primary justify-center py-3.5 text-base font-bold"
            >
              Procéder au paiement
              <ArrowRight size={18} />
            </Link>

            <p className="text-center text-xs text-gray-400 mt-3">
              Paiement sécurisé · Orange Money · Wave · COD
            </p>

            <Link
              href="/stores"
              className="mt-3 w-full flex items-center justify-center gap-1 text-sm text-[#1a5c38] hover:underline font-medium"
            >
              Continuer mes achats
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
