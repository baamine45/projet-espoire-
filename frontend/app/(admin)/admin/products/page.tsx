"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import Image from "next/image";
import {
  Plus, Search, Edit2, Trash2, ToggleLeft, ToggleRight,
  Package, Tag, Loader2, AlertCircle, ImagePlus, X,
} from "lucide-react";
import { products as productsApi, categories as categoriesApi } from "@/lib/api";
import { useAuthStore } from "@/lib/auth-store";
import { getProductImage } from "@/lib/product-images";
import type { Product, Category } from "@/lib/types";

const UNITS = ["pièce","kg","litre","sac","bidon","boîte","paquet","bouteille","régime","pack","sachet","flacon","tube","canette","plaquette","pot"];

const emptyForm = {
  name: "", description: "", price: "", discountPrice: "",
  stock: "", unit: "pièce", categoryId: "",
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toProduct(p: Record<string, any>, storeId: string): Product {
  const cat = typeof p.categoryId === "object" && p.categoryId !== null ? p.categoryId : null;
  const categoryId   = cat ? (cat._id ?? cat.id ?? "") as string : (p.categoryId ?? "") as string;
  const categoryName = cat ? (cat.name ?? "") as string : (p.categoryName ?? "") as string;
  return {
    id: p.id as string,
    storeId,
    categoryId,
    categoryName,
    name: p.name as string,
    description: (p.description ?? "") as string,
    price: (p.price ?? 0) as number,
    discountPrice: p.discountPrice as number | undefined,
    images: (p.images ?? []) as string[],
    stock: (p.stock ?? 0) as number,
    unit: (p.unit ?? "pièce") as string,
    isActive: (p.isActive ?? true) as boolean,
    rating: (p.rating ?? 0) as number,
    reviewCount: (p.reviewCount ?? 0) as number,
    createdAt: (p.createdAt ?? "") as string,
  };
}

export default function AdminProductsPage() {
  const { user } = useAuthStore();
  const storeId = user?.storeId as string | undefined;

  const [products, setProducts]     = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState("");

  const [showForm, setShowForm]   = useState(false);
  const [editing, setEditing]     = useState<Product | null>(null);
  const [saving, setSaving]       = useState(false);
  const [form, setForm]           = useState({ ...emptyForm });

  const [imageFile, setImageFile]     = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploadingImg, setUploadingImg] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [search, setSearch]       = useState("");
  const [catFilter, setCatFilter] = useState("all");

  // Chargement depuis l'API
  useEffect(() => {
    if (!storeId) { setLoading(false); return; }
    setLoading(true);
    Promise.all([
      productsApi.list(storeId),
      categoriesApi.list(storeId),
    ]).then(([prods, cats]) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setProducts((prods as Record<string, any>[]).map((p) => toProduct(p, storeId)));
      setCategories(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (cats as Record<string, any>[]).map((c) => ({
          id: c.id as string,
          storeId: c.storeId as string,
          name: c.name as string,
          emoji: (c.emoji ?? "") as string,
          displayOrder: (c.displayOrder ?? 0) as number,
          isActive: (c.isActive ?? true) as boolean,
        }))
      );
    }).catch(() => {
      setError("Impossible de charger les produits. Vérifiez votre connexion.");
    }).finally(() => setLoading(false));
  }, [storeId]);

  const filtered = useMemo(() => products.filter((p) => {
    const q = search.toLowerCase();
    const matchSearch = !q || p.name.toLowerCase().includes(q) || p.categoryName?.toLowerCase().includes(q);
    const matchCat = catFilter === "all" || p.categoryId === catFilter;
    return matchSearch && matchCat;
  }), [products, search, catFilter]);

  const openNew = () => {
    setEditing(null);
    setForm({ ...emptyForm, categoryId: categories[0]?.id ?? "" });
    setImageFile(null);
    setImagePreview(null);
    setShowForm(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({
      name: p.name, description: p.description ?? "",
      price: String(p.price),
      discountPrice: p.discountPrice ? String(p.discountPrice) : "",
      stock: String(p.stock), unit: p.unit, categoryId: p.categoryId,
    });
    setImageFile(null);
    setImagePreview(p.images?.[0] ?? null);
    setShowForm(true);
  };

  const closeForm = () => { setShowForm(false); setEditing(null); setImageFile(null); setImagePreview(null); };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!storeId) return;
    setSaving(true);
    try {
      let images: string[] = editing?.images ?? [];
      if (imageFile) {
        setUploadingImg(true);
        const url = await productsApi.uploadImage(storeId, imageFile);
        images = [url];
        setUploadingImg(false);
      }

      const payload = {
        name: form.name,
        description: form.description,
        price: Number(form.price),
        discountPrice: form.discountPrice ? Number(form.discountPrice) : undefined,
        stock: Number(form.stock),
        unit: form.unit,
        categoryId: form.categoryId,
        images,
      };

      if (editing) {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1"}/stores/${storeId}/products/${editing.id}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${JSON.parse(localStorage.getItem("samba-auth") ?? "{}").state?.token}`,
            },
            body: JSON.stringify(payload),
          }
        );
        const json = await res.json();
        if (!res.ok) throw new Error(json.message);
        const updated = json.data.product;
        if (updated._id) { updated.id = updated._id; delete updated._id; }
        setProducts((prev) => prev.map((p) =>
          p.id === editing.id ? toProduct(updated, storeId) : p
        ));
      } else {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1"}/stores/${storeId}/products`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${JSON.parse(localStorage.getItem("samba-auth") ?? "{}").state?.token}`,
            },
            body: JSON.stringify(payload),
          }
        );
        const json = await res.json();
        if (!res.ok) throw new Error(json.message);
        const p = json.data.product;
        if (p._id) { p.id = p._id; delete p._id; }
        setProducts((prev) => [toProduct(p, storeId), ...prev]);
      }
      closeForm();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Erreur lors de la sauvegarde");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (product: Product) => {
    if (!storeId) return;
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1"}/stores/${storeId}/products/${product.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${JSON.parse(localStorage.getItem("samba-auth") ?? "{}").state?.token}`,
          },
          body: JSON.stringify({ isActive: !product.isActive }),
        }
      );
      if (res.ok) {
        setProducts((prev) => prev.map((p) =>
          p.id === product.id ? { ...p, isActive: !p.isActive } : p
        ));
      }
    } catch { /* ignore */ }
  };

  const deleteProduct = async (product: Product) => {
    if (!storeId) return;
    if (!confirm(`Supprimer "${product.name}" ?`)) return;
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1"}/stores/${storeId}/products/${product.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${JSON.parse(localStorage.getItem("samba-auth") ?? "{}").state?.token}`,
          },
        }
      );
      if (res.ok) {
        setProducts((prev) => prev.filter((p) => p.id !== product.id));
      }
    } catch { /* ignore */ }
  };

  if (!storeId) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <AlertCircle size={36} className="text-orange-400 mb-3" />
        <p className="font-bold text-gray-700">Aucune boutique associée à ce compte.</p>
        <p className="text-sm text-gray-400 mt-1">Connectez-vous avec un compte admin de boutique.</p>
      </div>
    );
  }

  return (
    <div>
      {/* En-tête */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Produits</h1>
          <p className="text-gray-500 text-sm">
            {loading ? "Chargement…" : `${products.length} produit${products.length > 1 ? "s" : ""}`}
          </p>
        </div>
        <button onClick={openNew} className="btn-primary py-2.5 px-5 whitespace-nowrap">
          <Plus size={16} /> Ajouter un produit
        </button>
      </div>

      {/* Erreur */}
      {error && (
        <div className="mb-5 flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3">
          <AlertCircle size={15} className="shrink-0" />
          {error}
        </div>
      )}

      {/* Modal formulaire */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white px-6 pt-6 pb-4 border-b border-gray-100">
              <h2 className="font-bold text-gray-900 text-lg">
                {editing ? "Modifier le produit" : "Nouveau produit"}
              </h2>
            </div>
            <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">Nom *</label>
                <input type="text" placeholder="Ex: Tomates fraîches" value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })} required
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38]" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">Description</label>
                <textarea placeholder="Décrivez le produit..." value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1.5">Prix (FCFA) *</label>
                  <input type="number" placeholder="Ex: 1500" value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })} required min="0"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38]" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1.5">Prix promo <span className="text-gray-400 font-normal">(optionnel)</span></label>
                  <input type="number" placeholder="Ex: 1200" value={form.discountPrice}
                    onChange={(e) => setForm({ ...form, discountPrice: e.target.value })} min="0"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38]" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1.5">Stock *</label>
                  <input type="number" placeholder="Ex: 50" value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })} required min="0"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38]" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1.5">Unité *</label>
                  <select value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] bg-white">
                    {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">Catégorie *</label>
                <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} required
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] bg-white">
                  <option value="">— Choisir une catégorie —</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>
                  ))}
                </select>
              </div>

              {/* Upload image */}
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1.5">Image du produit</label>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="cursor-pointer border-2 border-dashed border-gray-200 hover:border-[#1a5c38] rounded-xl p-4 flex flex-col items-center gap-2 transition-colors"
                >
                  {imagePreview ? (
                    <div className="relative w-full h-36">
                      <Image src={imagePreview} alt="aperçu" fill className="object-contain rounded-lg" />
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setImageFile(null); setImagePreview(null); if (fileInputRef.current) fileInputRef.current.value = ""; }}
                        className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <ImagePlus size={28} className="text-gray-300" />
                      <p className="text-xs text-gray-400 text-center">Cliquez pour choisir une image<br/><span className="text-gray-300">JPG, PNG, WEBP — max 5 MB</span></p>
                    </>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={handleImageChange}
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={closeForm}
                  className="flex-1 border-2 border-gray-200 text-gray-600 font-semibold py-3 rounded-xl hover:border-gray-300 transition-colors text-sm">
                  Annuler
                </button>
                <button type="submit" disabled={saving || uploadingImg} className="flex-1 btn-primary justify-center py-3 font-bold disabled:opacity-70">
                  {uploadingImg ? <><Loader2 size={14} className="animate-spin" /> Upload image…</> :
                   saving      ? <><Loader2 size={14} className="animate-spin" /> Sauvegarde…</>  :
                   editing     ? "Enregistrer" : "Ajouter"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Filtres */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Rechercher un produit..." value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] transition-all" />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          <button onClick={() => setCatFilter("all")}
            className={`shrink-0 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${catFilter === "all" ? "bg-[#1a5c38] text-white" : "bg-white border border-gray-200 text-gray-600 hover:border-[#1a5c38]"}`}>
            <Tag size={11} className="inline mr-1" />Toutes
          </button>
          {categories.map((c) => (
            <button key={c.id} onClick={() => setCatFilter(c.id)}
              className={`shrink-0 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${catFilter === c.id ? "bg-[#1a5c38] text-white" : "bg-white border border-gray-200 text-gray-600 hover:border-[#1a5c38]"}`}>
              {c.emoji} {c.name}
            </button>
          ))}
        </div>
      </div>

      {/* Spinner */}
      {loading && (
        <div className="flex justify-center py-20">
          <Loader2 size={32} className="animate-spin text-[#1a5c38]" />
        </div>
      )}

      {/* Grille produits */}
      {!loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((product) => (
            <div key={product.id}
              className={`bg-white rounded-2xl border shadow-sm overflow-hidden transition-opacity ${!product.isActive ? "opacity-50" : "border-gray-100"}`}>
              <div className="h-28 relative overflow-hidden bg-gray-100">
                <Image
                  src={product.images?.[0] ?? getProductImage(product.id, product.categoryName)}
                  alt={product.name} fill className="object-cover"
                  sizes="(max-width: 640px) 50vw, 25vw" />
                {product.stock === 0 && (
                  <span className="absolute top-2 right-2 bg-red-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-full">Épuisé</span>
                )}
                {product.stock > 0 && product.stock <= 5 && (
                  <span className="absolute top-2 right-2 bg-orange-400 text-white text-[9px] font-bold px-2 py-0.5 rounded-full">{product.stock} restants</span>
                )}
                {product.discountPrice && (
                  <span className="absolute top-2 left-2 bg-[#f97316] text-white text-[9px] font-bold px-2 py-0.5 rounded-full">Promo</span>
                )}
              </div>
              <div className="p-4">
                <p className="font-bold text-gray-900 text-sm line-clamp-1">{product.name}</p>
                <p className="text-xs text-gray-400 mt-0.5">{product.categoryName}</p>
                <div className="flex items-center justify-between mt-2">
                  <div>
                    {product.discountPrice ? (
                      <div className="flex items-center gap-1.5">
                        <span className="font-black text-[#f97316] text-sm">{product.discountPrice.toLocaleString()} FCFA</span>
                        <span className="text-xs text-gray-400 line-through">{product.price.toLocaleString()}</span>
                      </div>
                    ) : (
                      <span className="font-black text-[#1a5c38]">{product.price.toLocaleString()} FCFA</span>
                    )}
                  </div>
                  <span className="text-xs text-gray-400">
                    Stock: <strong className="text-gray-700">{product.stock}</strong> {product.unit}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 mt-3">
                  <button onClick={() => openEdit(product)}
                    className="flex-1 flex items-center justify-center gap-1 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold py-2 rounded-lg transition-colors">
                    <Edit2 size={11} /> Modifier
                  </button>
                  <button onClick={() => toggleActive(product)} title={product.isActive ? "Désactiver" : "Activer"}
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${product.isActive ? "bg-green-100 text-green-600 hover:bg-green-200" : "bg-gray-100 text-gray-400 hover:bg-gray-200"}`}>
                    {product.isActive ? <ToggleRight size={15} /> : <ToggleLeft size={15} />}
                  </button>
                  <button onClick={() => deleteProduct(product)} title="Supprimer"
                    className="w-8 h-8 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 flex items-center justify-center transition-colors">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* Carte Ajouter */}
          <button onClick={openNew}
            className="bg-white rounded-2xl border-2 border-dashed border-gray-200 hover:border-[#1a5c38] hover:bg-[#1a5c38]/5 transition-all flex flex-col items-center justify-center gap-2 min-h-[200px] group">
            <div className="w-12 h-12 rounded-xl bg-gray-100 group-hover:bg-[#1a5c38] flex items-center justify-center transition-colors">
              <Plus size={22} className="text-gray-400 group-hover:text-white transition-colors" />
            </div>
            <span className="text-sm font-semibold text-gray-400 group-hover:text-[#1a5c38] transition-colors">
              Ajouter un produit
            </span>
          </button>

          {filtered.length === 0 && products.length > 0 && (
            <div className="col-span-full text-center py-12 text-gray-400">
              <Package size={36} className="mx-auto mb-2 opacity-30" />
              <p className="font-semibold">Aucun produit trouvé</p>
            </div>
          )}

          {products.length === 0 && !loading && (
            <div className="col-span-full text-center py-12 text-gray-400">
              <Package size={36} className="mx-auto mb-2 opacity-30" />
              <p className="font-semibold">Aucun produit dans cette boutique</p>
              <p className="text-sm mt-1">Cliquez sur &quot;Ajouter un produit&quot; pour commencer</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
