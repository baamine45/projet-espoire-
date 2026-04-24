"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Mail, Lock, Loader2, MessageCircle, FlaskConical } from "lucide-react";
import { auth as authApi } from "@/lib/api";
import { useAuthStore } from "@/lib/auth-store";

const DEMO_ACCOUNTS = [
  {
    label: "Super Admin",
    color: "bg-orange-500 hover:bg-orange-600",
    user: {
      id: "superadmin-1", email: "superadmin@samba.sn",
      firstName: "Super", lastName: "Admin",
      phone: "+221 77 000 00 00", role: "super_admin" as const,
      isActive: true, createdAt: "2024-01-01",
    },
    redirect: "/superadmin/dashboard",
  },
  {
    label: "Samba Ba — Pont Pharmacie",
    color: "bg-[#1a5c38] hover:bg-[#144a2d]",
    user: {
      id: "admin-1", email: "sambabapontpharmacie@gmail.com",
      firstName: "Samba", lastName: "Ba",
      phone: "+221 77 171 07 49", role: "store_admin" as const,
      storeId: "store-1", isActive: true, createdAt: "2024-01-01",
    },
    redirect: "/admin/dashboard",
  },
  {
    label: "Samba Ba — Almadies 2",
    color: "bg-[#1a5c38] hover:bg-[#144a2d]",
    user: {
      id: "admin-2", email: "sambabaalmadies@gmail.com",
      firstName: "Samba", lastName: "Ba",
      phone: "+221 77 171 07 49", role: "store_admin" as const,
      storeId: "store-2", isActive: true, createdAt: "2024-02-01",
    },
    redirect: "/admin/dashboard",
  },
  {
    label: "Rahmatoulah",
    color: "bg-[#1a5c38] hover:bg-[#144a2d]",
    user: {
      id: "admin-3", email: "rahmatoulah@gmail.com",
      firstName: "Rahmatoulah", lastName: "Diop",
      phone: "+221 77 234 56 78", role: "store_admin" as const,
      storeId: "store-3", isActive: true, createdAt: "2024-01-15",
    },
    redirect: "/admin/dashboard",
  },
  {
    label: "ISB Samba Ba",
    color: "bg-[#1a5c38] hover:bg-[#144a2d]",
    user: {
      id: "admin-4", email: "isbsambaba@gmail.com",
      firstName: "ISB", lastName: "Samba",
      phone: "+221 77 345 67 89", role: "store_admin" as const,
      storeId: "store-4", isActive: true, createdAt: "2024-03-01",
    },
    redirect: "/admin/dashboard",
  },
];

function LoginContent() {
  const { setAuth } = useAuthStore();
  const router      = useRouter();
  const searchParams = useSearchParams();
  const redirect    = searchParams.get("redirect") ?? null;
  const reason      = searchParams.get("reason");
  const emailParam  = searchParams.get("email") ?? "";

  const [form, setForm]           = useState({ email: emailParam, password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading]     = useState(false);
  const [showDemo, setShowDemo]   = useState(false);
  const [error, setError]         = useState(
    reason === "session_expired"
      ? "Connectez-vous avec votre compte pour passer une commande. Les comptes démo ne permettent pas de passer de vraies commandes."
      : ""
  );

  const loginDemo = (account: typeof DEMO_ACCOUNTS[0]) => {
    setAuth(account.user as Parameters<typeof setAuth>[0], "demo-token");
    router.push(account.redirect);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { user, token, refreshToken } = await authApi.login(form.email, form.password);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setAuth(user as any, token, refreshToken);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const role = (user as any).role;
      if (redirect) router.push(redirect);
      else if (role === "super_admin") router.push("/superadmin/dashboard");
      else if (role === "store_admin") router.push("/admin/dashboard");
      else router.push("/stores");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "";
      const isNetworkError = !msg || msg === "Failed to fetch" || msg.includes("fetch");
      if (isNetworkError) {
        // Backend absent — chercher un compte démo par email
        const demoMatch = DEMO_ACCOUNTS.find(
          (a) => a.user.email === form.email
        );
        if (demoMatch) {
          setAuth(demoMatch.user as Parameters<typeof setAuth>[0], "demo-token");
          router.push(redirect ?? demoMatch.redirect);
          return;
        }
        // Sinon : récupérer le compte inscrit en démo depuis localStorage
        try {
          const raw = localStorage.getItem("samba-auth");
          if (raw) {
            const saved = JSON.parse(raw) as { state?: { user?: { email?: string } } };
            if (saved?.state?.user?.email === form.email) {
              router.push(redirect ?? "/stores");
              return;
            }
          }
        } catch { /* ignore */ }
        setError("Backend indisponible. Utilisez les boutons démo ci-dessous ou inscrivez-vous d'abord.");
      } else {
        setError(msg || "Email ou mot de passe incorrect.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#1a5c38] to-[#2d7a4f] px-8 py-6 text-white text-center">
          <h1 className="text-2xl font-black">Bon retour !</h1>
          <p className="text-white/70 text-sm mt-1">
            Connectez-vous à votre compte Samba Market
          </p>
        </div>

        {/* Formulaire */}
        <div className="px-8 py-7">
          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Email ou téléphone
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="votre@email.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] transition-all"
                />
              </div>
            </div>

            {/* Mot de passe */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-sm font-semibold text-gray-700">
                  Mot de passe
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs text-[#1a5c38] hover:underline font-medium"
                >
                  Mot de passe oublié ?
                </Link>
              </div>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                  className="w-full pl-10 pr-11 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Se souvenir */}
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 accent-[#1a5c38] rounded" />
              <span className="text-sm text-gray-600">Se souvenir de moi</span>
            </label>

            {/* Bouton connexion */}
            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary justify-center py-3.5 text-base font-bold disabled:opacity-70"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Connexion...
                </>
              ) : (
                "Se connecter"
              )}
            </button>
          </form>

          {/* Séparateur */}
          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-400 font-medium">ou</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          {/* Comptes démo */}
          <div className="mb-5">
            <button
              type="button"
              onClick={() => setShowDemo(!showDemo)}
              className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-gray-200 hover:border-[#1a5c38] text-gray-500 hover:text-[#1a5c38] font-semibold py-2.5 rounded-xl transition-all text-sm"
            >
              <FlaskConical size={15} />
              Connexion démo (sans backend)
            </button>

            {showDemo && (
              <div className="mt-3 space-y-2">
                <p className="text-xs text-gray-400 text-center mb-2">Choisissez un compte de test</p>
                {DEMO_ACCOUNTS.map((account) => (
                  <button
                    key={account.user.id}
                    type="button"
                    onClick={() => loginDemo(account)}
                    className={`w-full ${account.color} text-white text-sm font-semibold py-2.5 rounded-xl transition-colors flex items-center justify-between px-4`}
                  >
                    <span>
                      {account.user.role === "super_admin" ? "👑 " : "🏪 "}
                      {account.label}
                    </span>
                    <span className="text-white/60 text-xs">
                      {account.user.role === "super_admin" ? "Super Admin" : "Admin boutique"}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* WhatsApp */}
          <a
            href="https://wa.me/221760184186"
            target="_blank"
            className="w-full flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-semibold py-3 rounded-xl transition-colors text-sm"
          >
            <MessageCircle size={18} />
            Commander via WhatsApp sans compte
          </a>

          {/* Lien inscription */}
          <p className="text-center text-sm text-gray-500 mt-5">
            Pas encore de compte ?{" "}
            <Link
              href="/register"
              className="text-[#1a5c38] font-bold hover:underline"
            >
              S&apos;inscrire gratuitement
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div>Chargement...</div>}>
      <LoginContent />
    </Suspense>
  );
}
