"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Mail, Phone, Lock, Eye, EyeOff,
  Loader2, CheckCircle, ChevronLeft, ShieldCheck,
} from "lucide-react";
import { auth as authApi } from "@/lib/api";

type Step = "verify" | "newpwd" | "done";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep]         = useState<Step>("verify");
  const [email, setEmail]       = useState("");
  const [phone, setPhone]       = useState("");
  const [newPwd, setNewPwd]     = useState("");
  const [confirmPwd, setConfirm]= useState("");
  const [showPwd, setShowPwd]   = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");

  // ── Étape 1 : vérifier email + téléphone ─────────────────────────────────
  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await authApi.verifyIdentity(email.toLowerCase().trim(), phone.trim());
      setStep("newpwd");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "";
      if (!msg || msg === "Failed to fetch" || msg.toLowerCase().includes("fetch")) {
        setError("Serveur inaccessible. Vérifiez que le backend est démarré.");
      } else {
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  // ── Étape 2 : nouveau mot de passe ───────────────────────────────────────
  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (newPwd.length < 8) {
      setError("Le mot de passe doit faire au moins 8 caractères.");
      return;
    }
    if (newPwd !== confirmPwd) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }
    setLoading(true);
    try {
      await authApi.resetPassword(
        email.toLowerCase().trim(),
        phone.trim(),
        newPwd,
      );
      setStep("done");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "";
      if (!msg || msg.toLowerCase().includes("fetch")) {
        setError("Serveur inaccessible. Réessayez.");
      } else {
        setError(msg);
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
          <h1 className="text-2xl font-black">Mot de passe oublié</h1>
          <p className="text-white/70 text-sm mt-1">
            {step === "verify" && "Vérifiez votre identité pour continuer"}
            {step === "newpwd" && "Créez votre nouveau mot de passe"}
            {step === "done"   && "Mot de passe modifié avec succès"}
          </p>
        </div>

        <div className="px-8 py-7">

          {/* ── Étape 1 : identité ── */}
          {step === "verify" && (
            <form onSubmit={handleVerify} className="space-y-4">
              <p className="text-sm text-gray-500 bg-gray-50 rounded-xl px-4 py-3">
                Entrez l&apos;email et le numéro de téléphone que vous avez utilisés lors de votre inscription.
              </p>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">
                  {error}
                  {error.includes("Aucun compte") && (
                    <Link href="/register" className="font-bold underline block mt-1">
                      Créer un compte →
                    </Link>
                  )}
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Adresse email
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="email" placeholder="votre@email.com" required
                    value={email} onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Numéro de téléphone
                </label>
                <div className="relative">
                  <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="tel" placeholder="77 123 45 67" required
                    value={phone} onChange={(e) => setPhone(e.target.value)}
                    autoComplete="tel"
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] transition-all"
                  />
                </div>
              </div>

              <button type="submit" disabled={loading}
                className="w-full btn-primary justify-center py-3.5 font-bold disabled:opacity-70">
                {loading
                  ? <><Loader2 size={16} className="animate-spin" /> Vérification...</>
                  : <><ShieldCheck size={16} /> Vérifier mon identité</>}
              </button>

              <a
                href={`https://wa.me/221760184186?text=${encodeURIComponent(
                  "Bonjour, j'ai oublié mon mot de passe et j'ai besoin d'aide pour le réinitialiser."
                )}`}
                target="_blank" rel="noreferrer"
                className="w-full flex items-center justify-center gap-2 border border-gray-200 hover:border-green-400 text-gray-500 hover:text-green-600 text-sm font-medium py-3 rounded-xl transition-all"
              >
                Contacter le support WhatsApp
              </a>
            </form>
          )}

          {/* ── Étape 2 : nouveau mot de passe ── */}
          {step === "newpwd" && (
            <form onSubmit={handleReset} className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-xl px-4 py-3 flex items-center gap-2 text-sm text-green-700">
                <ShieldCheck size={16} className="shrink-0" />
                Identité vérifiée pour <strong className="ml-1">{email}</strong>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Nouveau mot de passe <span className="text-gray-400 font-normal">(min. 8 caractères)</span>
                </label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type={showPwd ? "text" : "password"}
                    placeholder="••••••••" required minLength={8}
                    value={newPwd} onChange={(e) => setNewPwd(e.target.value)}
                    autoComplete="new-password"
                    className="w-full pl-10 pr-11 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] transition-all"
                  />
                  <button type="button" onClick={() => setShowPwd(!showPwd)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Confirmer le mot de passe
                </label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type={showPwd ? "text" : "password"}
                    placeholder="••••••••" required minLength={8}
                    value={confirmPwd} onChange={(e) => setConfirm(e.target.value)}
                    autoComplete="new-password"
                    className={`w-full pl-10 pr-4 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 transition-all ${
                      confirmPwd && confirmPwd !== newPwd
                        ? "border-red-300 focus:ring-red-200 focus:border-red-400"
                        : "border-gray-200 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38]"
                    }`}
                  />
                </div>
                {confirmPwd && confirmPwd !== newPwd && (
                  <p className="text-red-500 text-xs mt-1">Les mots de passe ne correspondent pas</p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading || !newPwd || !confirmPwd || newPwd !== confirmPwd}
                className="w-full btn-primary justify-center py-3.5 font-bold disabled:opacity-60"
              >
                {loading
                  ? <><Loader2 size={16} className="animate-spin" /> Modification...</>
                  : "Modifier le mot de passe"}
              </button>

              <button type="button"
                onClick={() => { setStep("verify"); setError(""); setNewPwd(""); setConfirm(""); }}
                className="w-full text-sm text-gray-400 hover:text-[#1a5c38] font-medium py-1 transition-colors"
              >
                ← Recommencer
              </button>
            </form>
          )}

          {/* ── Succès ── */}
          {step === "done" && (
            <div className="text-center py-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle size={32} className="text-green-500" />
              </div>
              <h3 className="font-bold text-gray-900 text-lg mb-2">Mot de passe modifié !</h3>
              <p className="text-gray-500 text-sm mb-6">
                Connectez-vous maintenant avec votre nouveau mot de passe.
              </p>
              <button
                onClick={() => router.push(`/login?email=${encodeURIComponent(email)}`)}
                className="w-full btn-primary justify-center py-3 font-bold"
              >
                Se connecter
              </button>
            </div>
          )}

          <Link href="/login"
            className="flex items-center justify-center gap-1 text-sm text-gray-400 hover:text-[#1a5c38] font-medium mt-5 transition-colors">
            <ChevronLeft size={14} /> Retour à la connexion
          </Link>
        </div>
      </div>
    </div>
  );
}
