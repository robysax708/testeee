"use client";

import { useEffect, useState } from "react";
import { X, Trash2, Plus, Minus, ShoppingBag } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { formatCurrency } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export function CartDrawer() {
  const {
    items,
    isOpen,
    isLoading,
    closeCart,
    removeItem,
    updateQuantity,
    getTotalItems,
    getTotalPrice,
    clearCartLocal,
  } = useCartStore();

  const total = getTotalPrice();
  const totalItems = getTotalItems();

  const [checkoutAberto, setCheckoutAberto] = useState(false);
  const [nome, setNome] = useState("");
  const [endereco, setEndereco] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [telefone, setTelefone] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeCart();
        setCheckoutAberto(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [closeCart]);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        setNome(user.user_metadata?.name || user.email?.split("@")[0] || "");
      }
    });
  }, []);

  const handleFinalizar = async () => {
    if (!nome || !endereco) {
      alert("Preencha seu nome e endereço!");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        alert("Faça login para finalizar o pedido!");
        return;
      }

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          notes: observacoes,
          whatsapp: telefone,
          nome,
          endereco,
          userId: user.id,
          userEmail: user.email,
          userName: user.user_metadata?.name,
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            product: item.product,
          })),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert("Erro ao salvar pedido: " + data.error);
        return;
      }

     const numero = "5519993328773";

      const listaItens = items
        .map((item) => `• ${item.quantity}x ${item.product.name} - ${formatCurrency(Number(item.product.price) * item.quantity)}`)
        .join("\n");

      const mensagem = `🍬 *Novo Pedido - DocesFestival ETEC* 🍬\n\n*Cliente:* ${nome}\n*Telefone:* ${telefone || "Não informado"}\n*Endereço:* ${endereco}\n\n*Itens:*\n${listaItens}\n\n*Total: ${formatCurrency(total)}*${observacoes ? `\n\n*Observações:* ${observacoes}` : ""}\n\n*Pedido #${data.order.id.slice(-8).toUpperCase()}*\nAguardo confirmação! 😊`;

      const link = `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;
      window.open(link, "_blank");

      clearCartLocal();
      setCheckoutAberto(false);
      closeCart();

      alert("Pedido enviado! ✅ Aguarde a confirmação pelo WhatsApp.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm"
          onClick={() => { closeCart(); setCheckoutAberto(false); }}
        />
      )}

      <div className={`fixed top-0 right-0 h-full w-full max-w-md bg-white z-50 shadow-2xl transform transition-transform duration-300 ease-in-out ${isOpen ? "translate-x-0" : "translate-x-full"}`}>

        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-rosa-100 bg-gradient-to-r from-rosa-50 to-roxo-50">
          <div className="flex items-center gap-2">
            <ShoppingBag className="text-rosa-500" size={22} />
            <h2 className="font-display text-xl text-rosa-600">
              {checkoutAberto ? "Finalizar Pedido" : "Carrinho 🛒"}
            </h2>
            {totalItems > 0 && !checkoutAberto && (
              <span className="bg-rosa-500 text-white text-xs font-bold rounded-full px-2 py-0.5">
                {totalItems}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {checkoutAberto && (
              <button
                onClick={() => setCheckoutAberto(false)}
                className="text-sm text-gray-500 hover:text-gray-700 font-semibold"
              >
                ← Voltar
              </button>
            )}
            <button
              onClick={() => { closeCart(); setCheckoutAberto(false); }}
              className="p-2 rounded-xl hover:bg-rosa-100 text-gray-500"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Conteúdo */}
        {!checkoutAberto ? (
          <div className="flex flex-col h-full pb-48 overflow-y-auto">
            {items.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-center p-8">
                <div className="text-6xl mb-4 animate-bounce_sweet">🛒</div>
                <h3 className="font-display text-xl text-gray-600 mb-2">Carrinho vazio!</h3>
                <p className="text-gray-400 text-sm mb-6">Adicione alguns doces deliciosos 🍬</p>
                <Link href="/catalogo" onClick={closeCart} className="btn-principal">
                  Ver Catálogo
                </Link>
              </div>
            ) : (
              <div className="p-4 space-y-3">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-3 bg-white rounded-xl border border-rosa-100 p-3 shadow-sm">
                    <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-rosa-50 flex-shrink-0">
                      {item.product.imageUrl ? (
                        <Image
                          src={item.product.imageUrl}
                          alt={item.product.name}
                          fill
                          className="object-cover"
                          sizes="64px"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full text-2xl">🍬</div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-gray-800 text-sm truncate">{item.product.name}</p>
                      <p className="text-rosa-600 font-bold">{formatCurrency(Number(item.product.price))}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <button
                          onClick={() => {
                            console.log("Item ID:", item.id, "Quantity:", item.quantity);
                            updateQuantity(item.id, item.quantity - 1);
                          }}
                          disabled={isLoading || item.quantity <= 1}
                          className="w-6 h-6 rounded-full bg-rosa-100 text-rosa-600 flex items-center justify-center hover:bg-rosa-200 disabled:opacity-50"
                        >
                          <Minus size={10} />
                        </button>
                        <span className="font-bold text-gray-800 w-6 text-center text-sm">{item.quantity}</span>
                        <button
                          onClick={() => {
                            console.log("Item ID:", item.id, "Quantity:", item.quantity);
                            updateQuantity(item.id, item.quantity + 1);
                          }}
                          disabled={isLoading}
                          className="w-6 h-6 rounded-full bg-rosa-100 text-rosa-600 flex items-center justify-center hover:bg-rosa-200 disabled:opacity-50"
                        >
                          <Plus size={10} />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col items-end justify-between">
                      <button
                        onClick={() => removeItem(item.id)}
                        disabled={isLoading}
                        className="p-1 text-gray-400 hover:text-red-500 disabled:opacity-50"
                      >
                        <Trash2 size={14} />
                      </button>
                      <p className="text-sm font-bold text-gray-700">
                        {formatCurrency(Number(item.product.price) * item.quantity)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col h-full pb-48 overflow-y-auto p-4 space-y-4">
            <div className="bg-rosa-50 rounded-2xl p-4 border border-rosa-100">
              <p className="font-bold text-gray-700 text-sm mb-1">📋 Resumo</p>
              <p className="text-gray-500 text-xs">
                {totalItems} item(s) • Total:{" "}
                <span className="font-bold text-rosa-600">{formatCurrency(total)}</span>
              </p>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">👤 Seu nome *</label>
              <input
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Seu nome completo"
                className="input-festa"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">📱 Seu WhatsApp</label>
              <input
                type="tel"
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
                placeholder="(11) 99999-9999"
                className="input-festa"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">📍 Endereço de entrega *</label>
              <input
                type="text"
                value={endereco}
                onChange={(e) => setEndereco(e.target.value)}
                placeholder="Rua, número, bairro..."
                className="input-festa"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">📝 Observações</label>
              <textarea
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
                placeholder="Alguma observação especial? (opcional)"
                className="input-festa resize-none h-20"
              />
            </div>
          </div>
        )}

        {/* Footer */}
        {items.length > 0 && (
          <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-rosa-100 p-4 space-y-3">
            {!checkoutAberto ? (
              <>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-gray-700">Total</span>
                  <span className="font-display text-2xl text-rosa-600">{formatCurrency(total)}</span>
                </div>
                <p className="text-xs text-center" style={{ color: "#7B5F5F" }}>
                  ⭐ Você vai ganhar {Math.floor(total)} pontos fidelidade!
                </p>
                <button
                  onClick={() => setCheckoutAberto(true)}
                  className="w-full btn-principal flex items-center justify-center gap-2"
                >
                  🛍️ Finalizar Pedido
                </button>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-gray-700">Total</span>
                  <span className="font-display text-2xl text-rosa-600">{formatCurrency(total)}</span>
                </div>
                <button
                  onClick={handleFinalizar}
                  disabled={loading}
                  className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-60"
                >
                  {loading ? "Enviando..." : "📱 Enviar Pedido via WhatsApp"}
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </>
  );
}