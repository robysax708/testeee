"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { formatCurrency, formatDate, STATUS_LABELS, STATUS_COLORS } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";

interface OrderItem {
  id: string;
  quantity: number;
  price: number;
  product: { name: string; imageUrl: string | null };
}

interface Order {
  id: string;
  status: string;
  total: number;
  notes: string | null;
  whatsapp: string | null;
  createdAt: string;
  items: OrderItem[];
}

export function PedidosContent() {
  const [pedidos, setPedidos] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [pontos, setPontos] = useState(0);
  const [userName, setUserName] = useState("");
  const [cancelando, setCancelando] = useState<string | null>(null);

  useEffect(() => {
    const buscarPedidos = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) { setLoading(false); return; }

      setUserName(user.user_metadata?.name || user.email?.split("@")[0] || "");

      const res = await fetch(`/api/orders?userEmail=${user.email}`);
      if (res.ok) {
        const data = await res.json();
        setPedidos(data.orders || []);
      }

      const resUser = await fetch(`/api/vendedor/pontos?userEmail=${user.email}`);
      if (resUser.ok) {
        const data = await resUser.json();
        setPontos(data.pontos || 0);
      }

      setLoading(false);
    };

    buscarPedidos();
  }, []);

  const cancelarPedido = async (pedidoId: string) => {
    if (!confirm("Tem certeza que deseja cancelar este pedido?")) return;

    setCancelando(pedidoId);
    try {
      const res = await fetch("/api/orders/cancelar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: pedidoId }),
      });

      if (res.ok) {
        setPedidos(pedidos.map((p) =>
          p.id === pedidoId ? { ...p, status: "CANCELADO" } : p
        ));
      } else {
        alert("Erro ao cancelar pedido.");
      }
    } finally {
      setCancelando(null);
    }
  };

  const gerarLinkWhatsApp = (pedido: Order) => {
    const numero = "5519993328773";
    const itens = pedido.items
      .map((i) => `• ${i.quantity}x ${i.product.name}`)
      .join("\n");

    const mensagem = `🍬 *DocesFestival ETEC*\n\nOlá! Gostaria de verificar meu pedido:\n\n*Pedido #${pedido.id.slice(-8).toUpperCase()}*\n\n*Itens:*\n${itens}\n\n*Total: ${formatCurrency(Number(pedido.total))}*\n\nAguardo retorno! 😊`;

    return `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-5xl animate-bounce_sweet">📦</div>
      </div>
    );
  }

  if (pedidos.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="text-6xl mb-4 animate-bounce_sweet">📦</div>
        <h2 className="font-display text-2xl text-gray-500 mb-3">Nenhum pedido ainda</h2>
        <p className="text-gray-400 mb-6">Que tal fazer seu primeiro pedido? 🍬</p>
        <Link href="/catalogo" className="btn-principal">Ver Catálogo</Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Pontos fidelidade */}
      <div className="bg-gradient-to-r from-rosa-500 to-rosa-700 rounded-2xl p-4 mb-6 text-white flex items-center justify-between">
        <div>
          <p className="text-white/80 text-sm">Seus pontos fidelidade</p>
          <p className="font-display text-3xl">⭐ {pontos}</p>
        </div>
        <div className="text-right">
          <p className="text-white/80 text-sm">Olá, {userName}!</p>
          <p className="text-xs text-white/60">{pedidos.length} pedido(s)</p>
        </div>
      </div>

      {/* Lista de pedidos */}
      <div className="space-y-6">
        {pedidos.map((pedido) => (
          <div key={pedido.id} className="bg-white rounded-2xl shadow-md border border-rosa-100 overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-4 bg-rosa-50 border-b border-rosa-100">
              <div>
                <p className="text-xs text-gray-400 font-mono">#{pedido.id.slice(-8).toUpperCase()}</p>
                <p className="text-sm text-gray-600">{formatDate(pedido.createdAt)}</p>
              </div>
              <span className={`text-sm font-bold px-3 py-1 rounded-full ${STATUS_COLORS[pedido.status]}`}>
                {STATUS_LABELS[pedido.status]}
              </span>
            </div>

            {/* Itens */}
            <div className="p-4 space-y-3">
              {pedido.items.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-rosa-50 flex-shrink-0">
                    {item.product.imageUrl ? (
                      <Image src={item.product.imageUrl} alt={item.product.name} fill className="object-cover" sizes="48px" />
                    ) : (
                      <div className="flex items-center justify-center h-full text-xl">🍬</div>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-gray-800 text-sm">{item.product.name}</p>
                    <p className="text-gray-500 text-xs">{item.quantity}x {formatCurrency(Number(item.price))}</p>
                  </div>
                  <p className="font-bold text-rosa-600 text-sm">
                    {formatCurrency(Number(item.price) * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-rosa-100 bg-gray-50 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500">Total do pedido</p>
                  <p className="font-display text-xl text-rosa-600">{formatCurrency(Number(pedido.total))}</p>
                </div>
              </div>

              {/* Botões de ação */}
              <div className="flex gap-2 flex-wrap">
                {/* Botão WhatsApp */}
                
                  href={gerarLinkWhatsApp(pedido)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white font-bold px-4 py-2 rounded-xl text-sm transition-all"
                <a>
                  📱 Falar no WhatsApp
                </a>

                {/* Botão cancelar - só aparece se pedido estiver pendente */}
                {pedido.status === "PENDENTE" && (
                  <button
                    onClick={() => cancelarPedido(pedido.id)}
                    disabled={cancelando === pedido.id}
                    className="flex items-center gap-2 bg-red-100 hover:bg-red-200 text-red-600 font-bold px-4 py-2 rounded-xl text-sm transition-all disabled:opacity-60"
                  >
                    {cancelando === pedido.id ? "Cancelando..." : "❌ Cancelar Pedido"}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}