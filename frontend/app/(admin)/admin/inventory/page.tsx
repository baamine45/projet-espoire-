"use client";

import { useState, useMemo } from "react";
import {
  AlertTriangle, TrendingDown, Package, Edit2, Save, X,
  Search, Store, ChevronDown, RefreshCw, CheckCircle2,
} from "lucide-react";
import { mockProducts, mockStores, mockCategories } from "@/lib/mock-data";
import { useAuthStore } from "@/lib/auth-store";

type StockProduct = (typeof mockProducts)[0] & { newStock: number };

export default function AdminInventoryPage() {
  const { user } = useAuthStore();

  // En production, user.storeId est défini automatiquement.
  // En mode démo (pas de backend), on permet de sélectionner la boutique manuellement.
  const [selectedStoreId, setSelectedStoreId] = useState<string>(
    user?.storeId ?? "store-1"
  );
  const [showStorePicker, setShowStorePicker] = useState(false);

  const store = useMemo(
    () => mockStores.find((s) => s.id === selectedStoreId),
    [selectedStoreId]
  );

  const storeCategories = useMemo(
    () => mockCategories.filter((c) => c.storeId === selectedStoreId),
    [selectedStoreId]
  );

  const [products, setProducts] = useState<StockProduct[]>(() =>
    mockProducts
      .filter((p) => p.storeId === selectedStoreId)
      .map((p) => ({ ...p, newStock: p.stock }))
  );

  // Resync quand la boutique change
  const handleStoreChange = (storeId: string) => {
    setSelectedStoreId(storeId);
    setShowStorePicker(false);
    setEditingId(null);
    setSearch("");
    setActiveCat("all");
    setProducts(
      mockProducts
        .filter((p) => p.storeId === storeId)
        .map((p) => ({ ...p, newStock: p.stock }))
    );
  };

  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [activeCat, setActiveCat] = useState("all");
  const [savedId, setSavedId] = useState<string | null>(null);

  const updateStock = (id: string, stock: number) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, stock, newStock: stock } : p))
    );
    setEditingId(null);
    setSavedId(id);
    setTimeout(() => setSavedId(null), 2000);
  };

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchSearch =
        search === "" ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.categoryName?.toLowerCase().includes(search.toLowerCase());
      const matchCat = activeCat === "all" || p.categoryId === activeCat;
      return matchSearch && matchCat;
    });
  }, [products, search, activeCat]);

  const lowStock = products.filter((p) => p.stock > 0 && p.stock <= 5).length;
  const outOfStock = products.filter((p) => p.stock === 0).length;

  const isDemoMode = !user?.storeId;

  return (
    <div>
      {/* En-tête */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Gestion du Stock</h1>
          <p className="text-gray-500 text-sm">
            {products.length} produits · {store?.name ?? "—"}
          </p>
        </div>

        {/* Sélecteur de boutique (mode démo) */}
        {isDemoMode && (
          <div className="relative">
            <button
              onClick={() => setShowStorePicker((v) => !v)}
              className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-semibold text-gray-700 hover:border-[#1a5c38] transition-colors shadow-sm"
            >
              <Store size={15} className="text-[#1a5c38]" />
              {store?.name.replace("Supérette ", "") ?? "Choisir boutique"}
              <ChevronDown size={14} className="text-gray-400" />
            </button>
            {showStorePicker && (
              <div className="absolute right-0 mt-2 w-72 bg-white border border-gray-100 rounded-2xl shadow-xl z-20 overflow-hidden">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wide px-4 pt-3 pb-1">
                  Boutiques disponibles
                </p>
                {mockStores.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => handleStoreChange(s.id)}
                    className={`w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors flex items-center justify-between ${
                      s.id === selectedStoreId ? "text-[#1a5c38] font-bold" : "text-gray-700"
                    }`}
                  >
                    <span>{s.name.replace("Supérette ", "")}</span>
                    {s.id === selectedStoreId && (
                      <CheckCircle2 size={14} className="text-[#1a5c38]" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bannière mode démo */}
      {isDemoMode && (
        <div className="mb-5 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-center gap-3">
          <RefreshCw size={15} className="text-amber-600 shrink-0" />
          <p className="text-sm text-amber-700">
            <strong>Mode démo</strong> — Sélectionnez une boutique ci-dessus. En production, chaque admin voit
            automatiquement sa boutique après connexion.
          </p>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {[
          {
            label: "Total produits",
            value: products.length,
            icon: Package,
            color: "bg-blue-50 text-blue-600",
            border: "border-blue-100",
          },
          {
            label: "Stock faible (≤ 5)",
            value: lowStock,
            icon: TrendingDown,
            color: "bg-orange-50 text-orange-600",
            border: "border-orange-100",
          },
          {
            label: "Rupture de stock",
            value: outOfStock,
            icon: AlertTriangle,
            color: "bg-red-50 text-red-600",
            border: "border-red-100",
          },
        ].map((s) => (
          <div
            key={s.label}
            className={`bg-white border ${s.border} rounded-2xl p-4 flex items-center gap-4 shadow-sm`}
          >
            <div className={`w-12 h-12 rounded-xl ${s.color} flex items-center justify-center`}>
              <s.icon size={22} />
            </div>
            <div>
              <p className="text-2xl font-black text-gray-900">{s.value}</p>
              <p className="text-sm text-gray-500">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Recherche + filtres catégorie */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm mb-4 p-4">
        <div className="relative mb-3">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher un produit..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] transition-all"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setActiveCat("all")}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              activeCat === "all"
                ? "bg-[#1a5c38] text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            Tous
          </button>
          {storeCategories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCat(cat.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                activeCat === cat.id
                  ? "bg-[#1a5c38] text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {cat.emoji} {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Tableau */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                {["Produit", "Catégorie", "Prix", "Stock actuel", "Statut", "Action"].map((h) => (
                  <th
                    key={h}
                    className="text-left px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-gray-400 text-sm">
                    Aucun produit trouvé
                  </td>
                </tr>
              ) : (
                filtered.map((p) => {
                  const stockStatus =
                    p.stock === 0
                      ? { label: "Rupture", color: "text-red-600 bg-red-100" }
                      : p.stock <= 5
                      ? { label: "Stock bas", color: "text-orange-600 bg-orange-100" }
                      : { label: "En stock", color: "text-green-600 bg-green-100" };

                  return (
                    <tr
                      key={p.id}
                      className={`hover:bg-gray-50 transition-colors ${
                        savedId === p.id ? "bg-green-50" : ""
                      }`}
                    >
                      <td className="px-4 py-3 font-semibold text-gray-800">
                        {p.name}
                        {savedId === p.id && (
                          <span className="ml-2 text-xs text-green-600 font-normal">
                            ✓ Sauvegardé
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-xs">{p.categoryName}</td>
                      <td className="px-4 py-3 font-bold text-[#1a5c38]">
                        {p.price.toLocaleString()} FCFA
                      </td>
                      <td className="px-4 py-3">
                        {editingId === p.id ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              min="0"
                              value={p.newStock}
                              onChange={(e) =>
                                setProducts((prev) =>
                                  prev.map((pr) =>
                                    pr.id === p.id
                                      ? { ...pr, newStock: Number(e.target.value) }
                                      : pr
                                  )
                                )
                              }
                              className="w-20 border border-gray-200 rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30"
                              autoFocus
                            />
                            <button
                              onClick={() => updateStock(p.id, p.newStock)}
                              className="w-7 h-7 bg-[#1a5c38] rounded-lg flex items-center justify-center text-white hover:bg-[#2d7a4f] transition-colors"
                              title="Confirmer"
                            >
                              <Save size={12} />
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              className="w-7 h-7 bg-gray-200 rounded-lg flex items-center justify-center text-gray-600 hover:bg-gray-300 transition-colors"
                              title="Annuler"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ) : (
                          <span className="font-bold text-gray-900">
                            {p.stock}{" "}
                            <span className="font-normal text-gray-400 text-xs">{p.unit}</span>
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`text-xs font-bold px-2.5 py-1 rounded-full ${stockStatus.color}`}
                        >
                          {stockStatus.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => {
                            setEditingId(p.id);
                            setSavedId(null);
                          }}
                          className="flex items-center gap-1.5 text-xs text-[#1a5c38] font-semibold hover:underline"
                        >
                          <Edit2 size={12} /> Modifier
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pied de tableau */}
        {filtered.length > 0 && (
          <div className="px-4 py-3 border-t border-gray-100 bg-gray-50 text-xs text-gray-400">
            {filtered.length} produit{filtered.length > 1 ? "s" : ""} affiché
            {filtered.length > 1 ? "s" : ""}
            {filtered.length < products.length && ` sur ${products.length}`}
          </div>
        )}
      </div>
    </div>
  );
}
