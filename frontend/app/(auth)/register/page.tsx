"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Eye, EyeOff, Mail, Lock, User, Phone, Loader2, CheckCircle,
} from "lucide-react";
import { auth as authApi } from "@/lib/api";
import { useAuthStore } from "@/lib/auth-store";

const steps = ["Informations", "Sécurité", "Confirmation"];

export default function RegisterPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();

  const [step, setStep]               = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading]         = useState(false);
  const [done, setDone]               = useState(false);
  const [submitError, setSubmitError] = useState("");

  const [form, setForm] = useState({
    firstName: "", lastName: "", email: "", phone: "",
    password: "", confirmPassword: "",
  });

  const update = (field: string, value: string) =>
    setForm((f) => ({ ...f, [field]: value }));

  // Validation étape 1
  const step0Valid =
    form.firstName.trim() !== "" &&
    form.lastName.trim()  !== "" &&
    form.email.trim()     !== "" &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email) &&
    form.phone.trim()     !== "";

  // Validation étape 2
  const step1Valid =
    form.password.length >= 8 &&
    form.password === form.confirmPassword;

  const nextStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 0 && !step0Valid) return;
    if (step === 1 && !step1Valid) return;
    if (step < 2) { setStep(step + 1); return; }
    handleSubmit();
  };

  const handleSubmit = async () => {
    setLoading(true);
    setSubmitError("");
    try {
      const { user, token, refreshToken } = await authApi.register({
        firstName: form.firstName,
        lastName:  form.lastName,
        email:     form.email,
        phone:     form.phone,
        password:  form.password,
      });
      // Connexion automatique après inscription
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setAuth(user as any, token, refreshToken);
      setDone(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "";
      // Backend indisponible → mode démo
      const isNetworkError = !msg || msg === "Failed to fetch" || msg.includes("fetch");
      if (isNetworkError) {
        // Simulation inscription démo
        const demoUser = {
          id: `customer-${Date.now()}`,
          email: form.email,
          firstName: form.firstName,
          lastName:  form.lastName,
          phone: form.phone,
          role: "customer" as const,
          isActive: true,
          createdAt: new Date().toISOString(),
        };
        setAuth(demoUser, "demo-token");
        setDone(true);
      } else {
        setSubmitError(msg || "Erreur lors de la création du compte.");
        setStep(0);
      }
    } finally {
      setLoading(false);
    }
  };

  // Écran succès
  if (done) {
    return (
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-2xl p-10 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={32} className="text-green-500" />
          </div>
          <h2 className="text-2xl font-black text-gray-900 mb-2">Compte créé !</h2>
          <p className="text-gray-500 text-sm mb-6">
            Bienvenue <strong>{form.firstName}</strong> ! Vous êtes connecté automatiquement.
          </p>
          <button
            onClick={() => router.push("/stores")}
            className="btn-primary justify-center w-full py-3"
          >
            Commencer mes achats
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md">
      <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#1a5c38] to-[#2d7a4f] px-8 py-6 text-white text-center">
          <h1 className="text-2xl font-black">Créer un compte</h1>
          <p className="text-white/70 text-sm mt-1">
            Rejoignez Samba Market et commandez facilement
          </p>

          {/* Étapes */}
          <div className="flex items-center justify-center gap-2 mt-4">
            {steps.map((s, i) => (
              <div key={s} className="flex items-center gap-2">
                <div className={`flex items-center gap-1.5 ${i <= step ? "text-white" : "text-white/40"}`}>
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${
                    i < step
                      ? "bg-white text-[#1a5c38] border-white"
                      : i === step
                      ? "border-white bg-white/20"
                      : "border-white/30"
                  }`}>
                    {i < step ? "✓" : i + 1}
                  </div>
                  <span className="text-xs font-medium hidden sm:block">{s}</span>
                </div>
                {i < steps.length - 1 && (
                  <div className={`w-6 h-px ${i < step ? "bg-white" : "bg-white/30"}`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Formulaire */}
        <div className="px-8 py-7">
          {submitError && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3">
              {submitError}
            </div>
          )}

          <form onSubmit={nextStep} className="space-y-4">
            {/* ── Étape 1 — Informations ── */}
            {step === 0 && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">Prénom *</label>
                    <div className="relative">
                      <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text" placeholder="Khadim" value={form.firstName}
                        onChange={(e) => update("firstName", e.target.value)} required
                        className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] transition-all"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-1.5">Nom *</label>
                    <input
                      type="text" placeholder="Diop" value={form.lastName}
                      onChange={(e) => update("lastName", e.target.value)} required
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">Email *</label>
                  <div className="relative">
                    <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="email" placeholder="votre@email.com" value={form.email}
                      onChange={(e) => update("email", e.target.value)} required
                      className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">Téléphone *</label>
                  <div className="relative">
                    <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="tel" placeholder="+221 77 XXX XX XX" value={form.phone}
                      onChange={(e) => update("phone", e.target.value)} required
                      className="w-full pl-9 pr-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] transition-all"
                    />
                  </div>
                </div>
              </>
            )}

            {/* ── Étape 2 — Sécurité ── */}
            {step === 1 && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">Mot de passe *</label>
                  <div className="relative">
                    <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Minimum 8 caractères" value={form.password}
                      onChange={(e) => update("password", e.target.value)}
                      required minLength={8}
                      className="w-full pl-9 pr-10 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38] transition-all"
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                  {/* Indicateur de force */}
                  {form.password && (
                    <div className="mt-2">
                      <div className="flex gap-1 mb-1">
                        {[1,2,3,4].map((i) => (
                          <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${
                            form.password.length >= i * 2
                              ? i <= 2 ? "bg-orange-400" : "bg-[#1a5c38]"
                              : "bg-gray-200"
                          }`} />
                        ))}
                      </div>
                      <p className="text-xs text-gray-400">
                        {form.password.length < 4 ? "Trop court" :
                         form.password.length < 6 ? "Faible" :
                         form.password.length < 8 ? "Moyen" : "Fort ✓"}
                      </p>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5">Confirmer le mot de passe *</label>
                  <div className="relative">
                    <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="password" placeholder="••••••••" value={form.confirmPassword}
                      onChange={(e) => update("confirmPassword", e.target.value)} required
                      className={`w-full pl-9 pr-3 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 transition-all ${
                        form.confirmPassword && form.password !== form.confirmPassword
                          ? "border-red-300 focus:ring-red-200 bg-red-50"
                          : form.confirmPassword && form.password === form.confirmPassword
                          ? "border-green-300 focus:ring-green-200 bg-green-50"
                          : "border-gray-200 focus:ring-[#1a5c38]/30 focus:border-[#1a5c38]"
                      }`}
                    />
                  </div>
                  {form.confirmPassword && form.password !== form.confirmPassword && (
                    <p className="text-xs text-red-500 mt-1">Les mots de passe ne correspondent pas</p>
                  )}
                  {form.confirmPassword && form.password === form.confirmPassword && (
                    <p className="text-xs text-green-600 mt-1">✓ Les mots de passe correspondent</p>
                  )}
                </div>
              </>
            )}

            {/* ── Étape 3 — Confirmation ── */}
            {step === 2 && (
              <div className="space-y-3">
                <div className="bg-gray-50 rounded-xl p-4 space-y-2.5 text-sm">
                  {[
                    { label: "Prénom",     value: form.firstName },
                    { label: "Nom",        value: form.lastName  },
                    { label: "Email",      value: form.email     },
                    { label: "Téléphone",  value: form.phone     },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex justify-between items-center">
                      <span className="text-gray-500">{label}</span>
                      <span className="font-semibold text-gray-800">{value}</span>
                    </div>
                  ))}
                </div>

                {/* Bouton modifier */}
                <button type="button" onClick={() => setStep(0)}
                  className="w-full text-xs text-[#1a5c38] font-semibold hover:underline text-center">
                  Modifier mes informations
                </button>

                <label className="flex items-start gap-2 cursor-pointer mt-2">
                  <input type="checkbox" required className="mt-0.5 w-4 h-4 accent-[#1a5c38]" />
                  <span className="text-xs text-gray-600">
                    J&apos;accepte les{" "}
                    <Link href="#" className="text-[#1a5c38] underline">conditions d&apos;utilisation</Link>{" "}
                    et la{" "}
                    <Link href="#" className="text-[#1a5c38] underline">politique de confidentialité</Link>
                  </span>
                </label>
              </div>
            )}

            {/* Boutons navigation */}
            <div className="flex gap-3 pt-1">
              {step > 0 && (
                <button type="button" onClick={() => setStep(step - 1)}
                  className="flex-1 border-2 border-gray-200 text-gray-600 font-semibold py-3 rounded-xl hover:border-gray-300 transition-colors text-sm">
                  Retour
                </button>
              )}
              <button
                type="submit"
                disabled={
                  loading ||
                  (step === 1 && !step1Valid)
                }
                className="flex-1 btn-primary justify-center py-3 font-bold disabled:opacity-60"
              >
                {loading ? (
                  <><Loader2 size={16} className="animate-spin" /> Création...</>
                ) : step === 2 ? "Créer mon compte" : "Continuer →"}
              </button>
            </div>
          </form>

          <p className="text-center text-sm text-gray-500 mt-5">
            Déjà un compte ?{" "}
            <Link href="/login" className="text-[#1a5c38] font-bold hover:underline">
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
