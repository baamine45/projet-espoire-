import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a5c38] via-[#1e6b42] to-[#2d7a4f] flex flex-col">
      {/* Header minimal */}
      <div className="p-5">
        <Link href="/" className="flex items-center gap-2 w-fit">
          <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
            <span className="text-white font-bold text-sm">S</span>
          </div>
          <div className="leading-tight">
            <span className="font-bold text-white text-lg block leading-none">SAMBA</span>
            <span className="text-[10px] text-white/50 font-medium uppercase tracking-widest">MARKET</span>
          </div>
        </Link>
      </div>

      {/* Contenu */}
      <div className="flex-1 flex items-center justify-center px-4 py-10">
        {children}
      </div>

      {/* Footer minimal */}
      <div className="text-center py-4 text-white/40 text-xs">
        © 2024 Samba Market · Livraison rapide à Dakar
      </div>
    </div>
  );
}
