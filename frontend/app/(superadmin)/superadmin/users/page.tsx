"use client";

import { useState } from "react";
import { Search, UserCheck, UserX, Shield, Store, User } from "lucide-react";

const mockUsers = [
  { id:"u1", name:"Khadim Diop",    email:"khadim@email.com",  phone:"+221 77 111 11 11", role:"customer",    orders:5,  joined:"Jan 2024", active:true },
  { id:"u2", name:"Aminata Sow",    email:"aminata@email.com", phone:"+221 77 222 22 22", role:"customer",    orders:12, joined:"Fév 2024", active:true },
  { id:"u3", name:"Moussa Admin",   email:"moussa@samba.com",  phone:"+221 77 333 33 33", role:"store_admin", orders:0,  joined:"Jan 2024", active:true },
  { id:"u4", name:"Fatou Ndiaye",   email:"fatou@email.com",   phone:"+221 77 444 44 44", role:"customer",    orders:8,  joined:"Mar 2024", active:true },
  { id:"u5", name:"Ibrahim Fall",   email:"ibrahim@email.com", phone:"+221 77 555 55 55", role:"customer",    orders:3,  joined:"Avr 2024", active:false },
  { id:"u6", name:"Rahma Admin",    email:"rahma@samba.com",   phone:"+221 77 666 66 66", role:"store_admin", orders:0,  joined:"Jan 2024", active:true },
];

const roleConfig = {
  customer:    { label: "Client",     icon: User,       color: "text-blue-600 bg-blue-100"    },
  store_admin: { label: "Admin Store",icon: Store,      color: "text-purple-600 bg-purple-100" },
  super_admin: { label: "Super Admin",icon: Shield,     color: "text-orange-600 bg-orange-100" },
};

export default function SuperAdminUsersPage() {
  const [users, setUsers] = useState(mockUsers);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  const filtered = users.filter((u) => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === "all" || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const toggle = (id: string) =>
    setUsers((prev) => prev.map((u) => u.id === id ? { ...u, active: !u.active } : u));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Utilisateurs</h1>
          <p className="text-gray-500 text-sm">{users.length} utilisateurs enregistrés</p>
        </div>
        <div className="flex gap-3">
          {[
            { label: "Clients",      value: users.filter(u => u.role === "customer").length,    color: "bg-blue-50 text-blue-700"   },
            { label: "Admins store", value: users.filter(u => u.role === "store_admin").length, color: "bg-purple-50 text-purple-700" },
          ].map((s) => (
            <div key={s.label} className={`${s.color} rounded-xl px-3 py-2 text-center`}>
              <p className="font-black text-lg leading-none">{s.value}</p>
              <p className="text-xs mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Filtres */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Rechercher nom ou email..."
            value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] transition-all" />
        </div>
        <div className="flex gap-2">
          {["all","customer","store_admin"].map((r) => (
            <button key={r} onClick={() => setRoleFilter(r)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all ${roleFilter === r ? "bg-[#1a5c38] text-white" : "bg-white border border-gray-200 text-gray-600"}`}>
              {r === "all" ? "Tous" : r === "customer" ? "Clients" : "Admins Store"}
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
                {["Utilisateur","Contact","Rôle","Commandes","Inscription","Statut","Action"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((user) => {
                const cfg = roleConfig[user.role as keyof typeof roleConfig];
                const Icon = cfg.icon;
                return (
                  <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-gradient-to-br from-[#1a5c38] to-[#2d7a4f] rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0">
                          {user.name.charAt(0)}
                        </div>
                        <p className="font-semibold text-gray-800">{user.name}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs text-gray-600">{user.email}</p>
                      <p className="text-xs text-gray-400">{user.phone}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full ${cfg.color}`}>
                        <Icon size={10} /> {cfg.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-gray-700">{user.orders}</td>
                    <td className="px-4 py-3 text-gray-400 text-xs">{user.joined}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${user.active ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
                        {user.active ? "Actif" : "Inactif"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => toggle(user.id)}
                        className={`flex items-center gap-1 text-xs font-semibold transition-colors ${
                          user.active ? "text-red-500 hover:text-red-700" : "text-green-600 hover:text-green-800"
                        }`}>
                        {user.active ? <><UserX size={12} /> Suspendre</> : <><UserCheck size={12} /> Activer</>}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
