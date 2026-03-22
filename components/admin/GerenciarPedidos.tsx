"use client";

import { useState } from "react";
import { OrderStatus } from "@/types";
import { formatCurrency, formatDate, STATUS_LABELS, STATUS_COLORS } from "@/lib/utils";
import { ChevronDown, ChevronUp } from "lucide-react";

interface Props {
  pedidosIniciais: any[];
}

const STATUS_OPTIONS: OrderStatus[] = ["PENDENTE", "PAGO", "PREPARANDO", "ENVIADO", "ENTREGUE", "CANCELADO"];

// Mensagens automáticas para cada status
function gerarMensagemWhatsApp(pedido: any, novoStatus: OrderStatus): string {
  const nome = pedido.user?.name || pedido.user?.email?.split("@")[0] || "Cliente";
  const id = pedido.id.slice(-8).toUpperCase();
  const total = formatCurrency(Number(pedido.total));
  const itens = pedido.items
    .map((item: any) => `• ${item.quantity}x ${item.product.name}`)
    .join("\n");

  const mensagens: Record<string, string> = {
    PAGO: `🍬 *DocesFestival ETEC*\n\nOlá ${nome}! ✅\n\nSeu pedido *#${id}* foi *confirmado e pago*!\nJá estamos separando seus doces com muito amor 🍫\n\n*Itens:*\n${itens}\n\n*Total: ${total}*\n\nQualquer dúvida é só falar! 😊`,
    PREPARANDO: `🍬 *DocesFestival ETEC*\n\nOlá ${nome}! 👨‍🍳\n\nSeu pedido *#${id}* está sendo *preparado*!\nNossos doceiros estão trabalhando com carinho nos seus produtos 🎂\n\n*Itens:*\n${itens}\n\nEm breve ficará pronto! 😊`,
    ENVIADO: `🍬 *DocesFestival ETEC*\n\nOlá ${nome}! 🚚\n\nSeu pedido *#${id}* saiu para *entrega*!\nFique de olho, logo chegará até você 📦\n\n*Itens:*\n${itens}\n\n*Total: ${total}*\n\nObrigado pela preferência! 😊`,
    ENTREGUE: `🍬 *DocesFestival ETEC*\n\nOlá ${nome}! 🎉\n\nSeu pedido *#${id}* foi *entregue*!\nEsperamos que você tenha adorado 😍\n\n*Itens:*\n${itens}\n\nNão esqueça de avaliar nossa loja! ⭐\nAté a próxima! 💕`,
    CANCELADO: `🍬 *DocesFestival ETEC*\n\nOlá ${nome}! 😢\n\nInfelizmente seu pedido *#${id}* foi *cancelado*.\n\nEntre em contato conosco para mais informações.\nPedimos desculpas pelo inconveniente! 🙏`,
  };

  return mensagens[novoStatus] || "";
}

export function GerenciarPedidos({ pedidosIniciais }: Props) {
  const [pedidos, setPedidos] = useState(pedidosIniciais);
  const [filtroStatus, setFiltroStatus] = useState("TODOS");
  const [pedidoExpandido, setPedidoExpandido] = useState<string | null>(null);

  const pedidosFiltrados = filtroStatus === "TODOS"
    ? pedidos
    : pedidos.filter((p) => p.status === filtroStatus);

  const atualizarStatus = async (pedido: any, novoStatus: OrderStatus) => {
    // Atualiza no banco
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId: pedido.id, status: novoStatus }),
    });

    if (res.ok) {
      setPedidos(pedidos.map((p) => p.id === pedido.id ? { ...p, status: novoStatus } : p));

      // Gera mensagem WhatsApp para o cliente
      const mensagem = gerarMensagemWhatsApp(pedido, novoStatus);
      if (mensagem && pedido.whatsapp) {
        const numero = pedido.whatsapp.replace(/\D/g, "");
        const link = `https://wa.me/55${numero}?text=${encodeURIComponent(mensagem)}`;
        window.open(link, "_blank");
      } else if (mensagem) {
        // Se não tem whatsapp salvo, pergunta
        const numero = prompt(`📱 Digite o WhatsApp do cliente ${pedido.user?.name || ""} para notificá-lo:`);
        if (numero) {
          const link = `https://wa.me/55${numero.replace(/\D/g, "")}?text=${encodeURIComponent(mensagem)}`;
          window.open(link, "_blank");
        }
      }
    }
  };

  return (
    <div>
      {/* Filtros por status */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button onClick={() => setFiltroStatus("TODOS")}
          className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${filtroStatus === "TODOS" ? "bg-gray-800 text-white" : "bg-gray-100 text-gray-600"}`}>
          Todos ({pedidos.length})
        </button>
        {STATUS_OPTIONS.map((status) => (
          <button key={status} onClick={() => setFiltroStatus(status)}
            className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${filtroStatus === status ? "bg-rosa-500 text-white" : "bg-gray-100 text-gray-600"}`}>
            {STATUS_LABELS[status]} ({pedidos.filter((p) => p.status === status).length})
          </button>
        ))}
      </div>

      {/* Lista de pedidos */}
      <div className="space-y-4">
        {pedidosFiltrados.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <div className="text-5xl mb-3">📭</div>
            <p>Nenhum pedido encontrado</p>
          </div>
        ) : (
          pedidosFiltrados.map((pedido) => (
            <div key={pedido.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              {/* Header */}
              <div className="flex items-center gap-4 p-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-bold text-gray-800">{pedido.user?.name || pedido.user?.email}</p>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${STATUS_COLORS[pedido.status]}`}>
                      {STATUS_LABELS[pedido.status]}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400">
                    #{pedido.id.slice(-8).toUpperCase()} • {formatDate(pedido.createdAt)}
                  </p>
                  {pedido.user?.phone && (
                    <p className="text-xs text-green-600">📱 {pedido.user.phone}</p>
                  )}
                </div>

                <p className="font-display text-xl text-rosa-600 mr-2">
                  {formatCurrency(Number(pedido.total))}
                </p>

                <button
                  onClick={() => setPedidoExpandido(pedidoExpandido === pedido.id ? null : pedido.id)}
                  className="p-2 rounded-xl hover:bg-gray-100"
                >
                  {pedidoExpandido === pedido.id ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </button>
              </div>

              {/* Botões de ação rápida */}
              <div className="px-4 pb-4 flex flex-wrap gap-2">
                {pedido.status === "PENDENTE" && (
                  <button
                    onClick={() => atualizarStatus(pedido, "PAGO")}
                    className="bg-green-500 hover:bg-green-600 text-white font-bold text-sm px-4 py-2 rounded-xl transition-all flex items-center gap-1"
                  >
                    ✅ Marcar como Pago
                  </button>
                )}
                {pedido.status === "PAGO" && (
                  <button
                    onClick={() => atualizarStatus(pedido, "PREPARANDO")}
                    className="bg-blue-500 hover:bg-blue-600 text-white font-bold text-sm px-4 py-2 rounded-xl transition-all flex items-center gap-1"
                  >
                    👨‍🍳 Em Preparo
                  </button>
                )}
                {pedido.status === "PREPARANDO" && (
                  <button
                    onClick={() => atualizarStatus(pedido, "ENVIADO")}
                    className="bg-purple-500 hover:bg-purple-600 text-white font-bold text-sm px-4 py-2 rounded-xl transition-all flex items-center gap-1"
                  >
                    🚚 Saiu para Entrega
                  </button>
                )}
                {pedido.status === "ENVIADO" && (
                  <button
                    onClick={() => atualizarStatus(pedido, "ENTREGUE")}
                    className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm px-4 py-2 rounded-xl transition-all flex items-center gap-1"
                  >
                    🎉 Marcar como Entregue
                  </button>
                )}
                {pedido.status !== "CANCELADO" && pedido.status !== "ENTREGUE" && (
                  <button
                    onClick={() => atualizarStatus(pedido, "CANCELADO")}
                    className="bg-red-100 hover:bg-red-200 text-red-600 font-bold text-sm px-4 py-2 rounded-xl transition-all"
                  >
                    ❌ Cancelar
                  </button>
                )}
              </div>

              {/* Itens expandidos */}
              {pedidoExpandido === pedido.id && (
                <div className="border-t border-gray-100 p-4 bg-gray-50">
                  <h4 className="font-bold text-sm text-gray-700 mb-3">Itens do pedido:</h4>
                  <div className="space-y-2">
                    {pedido.items.map((item: any) => (
                      <div key={item.id} className="flex items-center justify-between text-sm">
                        <span className="text-gray-700">{item.quantity}x {item.product.name}</span>
                        <span className="font-bold text-gray-800">
                          {formatCurrency(Number(item.price) * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                  {pedido.notes && (
                    <div className="mt-3 p-3 bg-yellow-50 rounded-xl">
                      <p className="text-xs font-bold text-yellow-700">📝 Observações:</p>
                      <p className="text-sm text-gray-700">{pedido.notes}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}