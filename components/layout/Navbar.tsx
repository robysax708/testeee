"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ShoppingCart, LogOut, LayoutDashboard, Menu, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useCartStore } from "@/store/cartStore";
import { useRouter } from "next/navigation";

// Emails com acesso especial
const ADMIN_EMAILS = ["sroberty60@gmail.com"];
const VENDEDOR_EMAILS = ["vendedor@gmail.com"];

export function Navbar() {
  const [user, setUser] = useState<any>(null);
  const [tipoAcesso, setTipoAcesso] = useState<"ADMIN" | "VENDEDOR" | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const { getTotalItems, toggleCart, fetchCart } = useCartStore();
  const router = useRouter();
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
      if (user) {
        fetchCart();
        if (ADMIN_EMAILS.includes(user.email!)) {
          setTipoAcesso("ADMIN");
        } else if (VENDEDOR_EMAILS.includes(user.email!)) {
          setTipoAcesso("VENDEDOR");
        }
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setUser(session?.user ?? null);
        if (session?.user) {
          fetchCart();
          if (ADMIN_EMAILS.includes(session.user.email!)) {
            setTipoAcesso("ADMIN");
          } else if (VENDEDOR_EMAILS.includes(session.user.email!)) {
            setTipoAcesso("VENDEDOR");
          } else {
            setTipoAcesso(null);
          }
        } else {
          setTipoAcesso(null);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const totalItems = getTotalItems();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setTipoAcesso(null);
    router.push("/");
    router.refresh();
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-rosa-100 shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="font-display text-2xl text-rosa-500 hover:text-rosa-600 transition-colors">
            🍬 DocesFestival
          </Link>

          {/* Links Desktop */}
          <div className="hidden md:flex items-center gap-6">
            <Link href="/" className="text-gray-700 hover:text-rosa-500 font-semibold transition-colors">
              Início
            </Link>
            <Link href="/catalogo" className="text-gray-700 hover:text-rosa-500 font-semibold transition-colors">
              Catálogo
            </Link>
            <Link href="/contato" className="text-gray-700 hover:text-rosa-500 font-semibold transition-colors">Contato</Link>
            {user && (
              <Link href="/pedidos" className="text-gray-700 hover:text-rosa-500 font-semibold transition-colors">
                Meus Pedidos
              </Link>
            )}
            {/* Botão Admin */}
            {tipoAcesso === "ADMIN" && (
              <Link
                href="/admin"
                className="flex items-center gap-1 bg-rosa-500 text-white font-bold px-3 py-1.5 rounded-xl hover:bg-rosa-600 transition-all text-sm"
              >
                <LayoutDashboard size={14} />
                Admin
              </Link>
            )}
            {/* Botão Vendedor */}
            {tipoAcesso === "VENDEDOR" && (
              <Link
                href="/vendedor"
                className="flex items-center gap-1 bg-roxo-500 text-white font-bold px-3 py-1.5 rounded-xl hover:bg-roxo-600 transition-all text-sm"
              >
                🏪 Vendedor
              </Link>
            )}
          </div>

          {/* Ações direita */}
          <div className="flex items-center gap-3">
            {/* Carrinho */}
            <button
              onClick={toggleCart}
              className="relative p-2 rounded-xl hover:bg-rosa-50 transition-colors group"
            >
              <ShoppingCart className="text-gray-700 group-hover:text-rosa-500 transition-colors" size={22} />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-rosa-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </button>

            {/* Auth Desktop */}
            {user ? (
              <div className="hidden md:flex items-center gap-2">
                <span className="text-sm text-gray-600 font-medium">
                  {user.email?.split("@")[0]} 👋
                </span>
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-xl hover:bg-rosa-50 text-gray-500 hover:text-rosa-500"
                >
                  <LogOut size={18} />
                </button>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link href="/auth/login" className="text-gray-700 hover:text-rosa-500 font-semibold px-3 py-2">
                  Entrar
                </Link>
                <Link href="/auth/register" className="btn-principal text-sm py-2 px-4">
                  Cadastrar
                </Link>
              </div>
            )}

            {/* Menu Mobile */}
            <button
              className="md:hidden p-2 rounded-xl hover:bg-rosa-50"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Menu Mobile Expandido */}
        {menuOpen && (
          <div className="md:hidden pb-4 border-t border-rosa-100 mt-2 pt-4 flex flex-col gap-3">
            <Link href="/" className="font-semibold text-gray-700" onClick={() => setMenuOpen(false)}>
              🏠 Início
            </Link>
            <Link href="/catalogo" className="font-semibold text-gray-700" onClick={() => setMenuOpen(false)}>
              🍬 Catálogo
            </Link>
            <Link href="/contato" className="font-semibold text-gray-700" onClick={() => setMenuOpen(false)}>💌 Contato</Link>
            {user && (
              <Link href="/pedidos" className="font-semibold text-gray-700" onClick={() => setMenuOpen(false)}>
                📦 Meus Pedidos
              </Link>
            )}
            {/* Botão Admin Mobile */}
            {tipoAcesso === "ADMIN" && (
              <Link
                href="/admin"
                className="font-bold text-white bg-rosa-500 px-4 py-2 rounded-xl text-center"
                onClick={() => setMenuOpen(false)}
              >
                ⚙️ Painel Admin
              </Link>
            )}
            {/* Botão Vendedor Mobile */}
            {tipoAcesso === "VENDEDOR" && (
              <Link
                href="/vendedor"
                className="font-bold text-white bg-roxo-500 px-4 py-2 rounded-xl text-center"
                onClick={() => setMenuOpen(false)}
              >
                🏪 Painel Vendedor
              </Link>
            )}
            {user ? (
              <button onClick={handleLogout} className="text-left text-gray-500 font-semibold">
                👋 Sair
              </button>
            ) : (
              <div className="flex gap-3">
                <Link href="/auth/login" className="font-semibold text-gray-700" onClick={() => setMenuOpen(false)}>
                  Entrar
                </Link>
                <Link href="/auth/register" className="btn-principal text-sm py-2 px-4" onClick={() => setMenuOpen(false)}>
                  Cadastrar
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}