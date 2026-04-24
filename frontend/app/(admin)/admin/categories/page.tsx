"use client";

import { useState } from "react";
import { Plus, Edit2, Trash2, GripVertical } from "lucide-react";
import { mockCategories } from "@/lib/mock-data";
import type { Category } from "@/lib/types";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState(mockCategories);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState({ name: "", emoji: "🛒" });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      setCategories((prev) => prev.map((c) => c.id === editing.id ? { ...c, ...form } : c));
    } else {
      setCategories((prev) => [...prev, {
        id: `cat-${Date.now()}`, storeId: "store-1", name: form.name, emoji: form.emoji,
        displayOrder: prev.length + 1, isActive: true,
      }]);
    }
    setShowForm(false); setEditing(null); setForm({ name: "", emoji: "🛒" });
  };

  const openEdit = (c: Category) => {
    setEditing(c); setForm({ name: c.name, emoji: c.emoji || "🛒" }); setShowForm(true);
  };

  const toggle = (id: string) =>
    setCategories((prev) => prev.map((c) => c.id === id ? { ...c, isActive: !c.isActive } : c));

  const emojis = ["🥦","🍞","🥛","🥩","🛒","🧃","🧴","❄️","🍎","🧀","🥚","🍫","🌾","🐟","🥗"];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Catégories</h1>
          <p className="text-gray-500 text-sm">{categories.length} catégories configurées</p>
        </div>
        <button onClick={() => { setShowForm(true); setEditing(null); setForm({ name: "", emoji: "🛒" }); }}
          className="btn-primary py-2.5 px-5">
          <Plus size={16} /> Nouvelle catégorie
        </button>
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <h2 className="font-bold text-gray-900 text-lg mb-5">
              {editing ? "Modifier la catégorie" : "Nouvelle catégorie"}
            </h2>
            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Emoji</label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {emojis.map((e) => (
                    <button key={e} type="button"
                      onClick={() => setForm({ ...form, emoji: e })}
                      className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center transition-all ${form.emoji === e ? "bg-[#1a5c38]/10 border-2 border-[#1a5c38]" : "bg-gray-100 hover:bg-gray-200"}`}>
                      {e}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Nom *</label>
                <input type="text" placeholder="ex: Fruits & Légumes" value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })} required
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38]" />
              </div>
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => { setShowForm(false); setEditing(null); }}
                  className="flex-1 border-2 border-gray-200 text-gray-600 font-semibold py-3 rounded-xl text-sm">
                  Annuler
                </button>
                <button type="submit" className="flex-1 btn-primary justify-center py-3 font-bold">
                  {editing ? "Mettre à jour" : "Créer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Liste */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="divide-y divide-gray-50">
          {categories.map((cat, index) => (
            <div key={cat.id} className="flex items-center gap-4 px-5 py-4 hover:bg-gray-50 transition-colors">
              <GripVertical size={16} className="text-gray-300 cursor-grab shrink-0" />
              <span className="text-2xl w-10 text-center">{cat.emoji}</span>
              <div className="flex-1">
                <p className={`font-bold text-sm ${cat.isActive ? "text-gray-900" : "text-gray-400 line-through"}`}>
                  {cat.name}
                </p>
                <p className="text-xs text-gray-400">Ordre : {index + 1}</p>
              </div>
              <div className={`w-2 h-2 rounded-full ${cat.isActive ? "bg-green-500" : "bg-gray-300"}`} />
              <div className="flex items-center gap-1.5">
                <button onClick={() => openEdit(cat)}
                  className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center justify-center text-gray-600 transition-colors">
                  <Edit2 size={13} />
                </button>
                <button onClick={() => toggle(cat.id)}
                  className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${
                    cat.isActive ? "bg-yellow-100 text-yellow-700 hover:bg-yellow-200" : "bg-green-100 text-green-700 hover:bg-green-200"
                  }`}>
                  {cat.isActive ? "Masquer" : "Afficher"}
                </button>
                <button onClick={() => setCategories((p) => p.filter((c) => c.id !== cat.id))}
                  className="w-8 h-8 bg-red-50 hover:bg-red-100 rounded-lg flex items-center justify-center text-red-500 transition-colors">
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
