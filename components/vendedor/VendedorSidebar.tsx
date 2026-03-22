"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Home, Menu, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useState, useEffect } from "react";

interface Props {
  userName: string;
}

// Emails com acesso ao painel vendedor
const VENDEDOR_EMAILS = [
  "vendedor@gmail.com",
];

const ADMIN_EMAILS = [
  "sroberty60@gmail.com",
];

const MENU_ITEMS = [
  { href: "/vendedor", label: "Dashboard", emoji: "📊" },
  { href: "/vendedor/vendas", label: "Registrar Vendas", emoji: "🛒" },
  { href: "/vendedor/pontos", label: "Meus Pontos", emoji: "⭐" },
];

export function VendedorSidebar({ userName }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [verificando, setVerificando] = useState(true);
  const [nomeUser, setNomeUser] = useState(userName);

  useEffect(() => {
    const verificar = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        router.push("/auth/login");
        return;
      }

      const temAcesso =
        VENDEDOR_EMAILS.includes(user.email!) ||
        ADMIN_EMAILS.includes(user.email!);

      if (!temAcesso) {
        alert("Você não tem acesso ao painel vendedor!");
        router.push("/");
        return;
      }

      setNomeUser(user.email || "Vendedor");
      setVerificando(false);
    };

    verificar();
  }, []);

  if (verificando) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-white">
        <div className="text-center">
          <div className="text-5xl mb-4 animate-bounce_sweet">🍬</div>
          <p className="text-gray-500 font-bold">Verificando acesso...</p>
        </div>
      </div>
    );
  }

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-6 border-b border-rosa-100">
        <Link href="/" className="font-display text-2xl text-rosa-500">
          🍬 DocesFestival
        </Link>
        <p className="text-xs text-gray-500 mt-1">Painel Vendedor</p>
      </div>

      <div className="px-6 py-4 bg-rosa-50 border-b border-rosa-100">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-roxo-500 flex items-center justify-center text-white font-bold text-sm">
            {nomeUser.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="font-bold text-gray-800 text-sm truncate max-w-[140px]">{nomeUser}</p>
            <p className="text-xs text-roxo-600 font-bold">🏪 Vendedor</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {MENU_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm transition-all ${
                isActive
                  ? "bg-rosa-500 text-white shadow-md"
                  : "text-gray-600 hover:bg-rosa-50 hover:text-rosa-600"
              }`}
            >
              <span className="text-lg">{item.emoji}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-100 space-y-2">
        <Link
          href="/"
          className="flex items-center gap-3 px-4 py-2 text-gray-500 hover:text-gray-700 text-sm font-semibold"
        >
          <Home size={16} /> Ver Site
        </Link>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-2 text-gray-500 hover:text-red-500 text-sm font-semibold w-full"
        >
          <LogOut size={16} /> Sair
        </button>
      </div>
    </div>
  );

  return (
    <>
      <button
        className="md:hidden fixed top-4 left-4 z-50 bg-white p-2 rounded-xl shadow-md"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside className="hidden md:flex flex-col fixed left-0 top-0 h-full w-64 bg-white border-r border-gray-100 shadow-sm z-30">
        <SidebarContent />
      </aside>

      <aside
        className={`md:hidden fixed left-0 top-0 h-full w-64 bg-white shadow-xl z-50 transform transition-transform ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <SidebarContent />
      </aside>
    </>
  );
}