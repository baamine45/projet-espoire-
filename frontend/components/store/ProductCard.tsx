"use client";

import { useState } from "react";
import Image from "next/image";
import { ShoppingCart, Plus, Minus, Star, Tag } from "lucide-react";
import { useCartStore } from "@/lib/cart-store";
import { getProductImage } from "@/lib/product-images";
import type { Product, Store } from "@/lib/types";

interface Props {
  product: Product;
  store: Store;
}

export default function ProductCard({ product, store }: Props) {
  const [qty, setQty] = useState(0);
  const [added, setAdded] = useState(false);
  const [imgSrc, setImgSrc] = useState(
    product.images?.[0] || getProductImage(product.id, product.categoryName)
  );
  const { addItem, updateQuantity, removeItem } = useCartStore();

  const effectivePrice = product.discountPrice ?? product.price;
  const hasDiscount = !!product.discountPrice;

  const handleAdd = () => {
    setQty(1);
    setAdded(true);
    addItem({
      productId: product.id,
      storeId: store.id,
      storeName: store.name,
      storePhone: store.phone,
      name: product.name,
      price: product.price,
      discountPrice: product.discountPrice,
      image: imgSrc,
      unit: product.unit,
      quantity: 1,
    });
    setTimeout(() => setAdded(false), 1500);
  };

  const handleIncrease = () => {
    setQty((q) => q + 1);
    updateQuantity(product.id, store.id, qty + 1);
  };

  const handleDecrease = () => {
    if (qty <= 1) {
      setQty(0);
      removeItem(product.id, store.id);
    } else {
      setQty((q) => q - 1);
      updateQuantity(product.id, store.id, qty - 1);
    }
  };

  return (
    <div className="card border border-gray-100 bg-white overflow-hidden group">
      {/* Image produit */}
      <div className="relative h-36 bg-gray-100 overflow-hidden">
        <Image
          src={imgSrc}
          alt={product.name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-300"
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
          onError={() => setImgSrc("/store-logo.jpeg")}
        />
        {/* Badges */}
        {hasDiscount && (
          <span className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full flex items-center gap-0.5 z-10">
            <Tag size={8} /> Promo
          </span>
        )}
        {product.stock > 0 && product.stock <= 5 && (
          <span className="absolute top-2 right-2 bg-orange-500/90 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full z-10">
            {product.stock} restants
          </span>
        )}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-white/75 flex items-center justify-center z-10">
            <span className="text-xs font-bold text-gray-500 bg-white px-3 py-1 rounded-full shadow-sm">
              Épuisé
            </span>
          </div>
        )}
      </div>

      {/* Contenu */}
      <div className="p-3">
        <p className="font-bold text-gray-900 text-sm leading-tight line-clamp-2 group-hover:text-[#1a5c38] transition-colors">
          {product.name}
        </p>
        {product.description && (
          <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">{product.description}</p>
        )}

        {/* Rating */}
        <div className="flex items-center gap-1 mt-1.5">
          <Star size={10} className="text-yellow-400 fill-yellow-400" />
          <span className="text-xs text-gray-500">
            {product.rating} ({product.reviewCount})
          </span>
          <span className="ml-auto text-xs text-gray-400 bg-gray-50 px-2 py-0.5 rounded-full">
            /{product.unit}
          </span>
        </div>

        {/* Prix */}
        <div className="flex items-baseline gap-2 mt-2">
          <span className="font-black text-[#1a5c38] text-base">
            {effectivePrice.toLocaleString()} FCFA
          </span>
          {hasDiscount && (
            <span className="text-xs text-gray-400 line-through">
              {product.price.toLocaleString()}
            </span>
          )}
        </div>

        {/* Bouton ajout / quantité */}
        {product.stock === 0 ? (
          <button disabled className="mt-3 w-full bg-gray-100 text-gray-400 text-xs font-semibold py-2 rounded-xl cursor-not-allowed">
            Épuisé
          </button>
        ) : qty === 0 ? (
          <button
            onClick={handleAdd}
            className={`mt-3 w-full flex items-center justify-center gap-1.5 text-white text-xs font-bold py-2.5 rounded-xl transition-all ${
              added ? "bg-green-500 scale-95" : "bg-[#f97316] hover:bg-[#ea6c0a]"
            }`}
          >
            <ShoppingCart size={14} />
            {added ? "Ajouté !" : "Ajouter au panier"}
          </button>
        ) : (
          <div className="mt-3 flex items-center justify-between bg-[#1a5c38] rounded-xl overflow-hidden">
            <button onClick={handleDecrease} className="text-white px-3 py-2.5 hover:bg-[#144a2d] transition-colors">
              <Minus size={14} />
            </button>
            <span className="text-white font-bold text-sm flex-1 text-center">{qty}</span>
            <button onClick={handleIncrease} className="text-white px-3 py-2.5 hover:bg-[#144a2d] transition-colors">
              <Plus size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
