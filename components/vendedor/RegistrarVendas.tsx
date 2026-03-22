"use client";

import { useState } from "react";
import { Plus, Minus, Trash2, CheckCircle } from "lucide-react";
import { Product } from "@/types";
import { formatCurrency, CATEGORY_LABELS } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import Image from "next/image";

interface Props {
  produtos: Product[];
}

interface ItemVenda {
  productId: string;
  produto: Product;
  quantity: number;
}

export function RegistrarVendas({ produtos }: Props) {
  const [itens, setItens] = useState<ItemVenda[]>([]);
  const [loading, setLoading] = useState(false);
  const [sucesso, setSucesso] = useState<{
    totalVenda: number;
    pontosGanhos: number;
    totalPontos: number;
  } | null>(null);
  const [busca, setBusca] = useState("");

  const produtosFiltrados = produtos.filter((p) =>
    p.name.toLowerCase().includes(busca.toLowerCase())
  );

  const adicionarItem = (produto: Product) => {
    const existente = itens.find((i) => i.productId === produto.id);
    if (existente) {
      setItens(itens.map((i) =>
        i.productId === produto.id ? { ...i, quantity: i.quantity + 1 } : i
      ));
    } else {
      setItens([...itens, { productId: produto.id, produto, quantity: 1 }]);
    }
  };

  const atualizarQuantidade = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      setItens(itens.filter((i) => i.productId !== productId));
      return;
    }
    setItens(itens.map((i) => i.productId === productId ? { ...i, quantity } : i));
  };

  const removerItem = (productId: string) => {
    setItens(itens.filter((i) => i.productId !== productId));
  };

  const totalVenda = itens.reduce(
    (sum, item) => sum + Number(item.produto.price) * item.quantity, 0
  );

  const handleRegistrar = async () => {
    if (itens.length === 0) {
      alert("Adicione pelo menos um produto!");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        alert("Faça login novamente!");
        return;
      }

      const res = await fetch("/api/vendedor/registrar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itens: itens.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
          })),
          userEmail: user.email,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert("Erro: " + data.error);
        return;
      }

      setSucesso(data);
      setItens([]);
      setBusca("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Lista de produtos */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h3 className="font-bold text-gray-800 mb-4">🍬 Selecionar Produtos</h3>

        <input
          type="text"
          placeholder="Buscar produto..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          className="input-festa mb-4"
        />

        <div className="space-y-2 max-h-96 overflow-y-auto">
          {produtosFiltrados.map((produto) => (
            <div
              key={produto.id}
              className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:border-rosa-200 hover:bg-rosa-50 cursor-pointer transition-all"
              onClick={() => adicionarItem(produto)}
            >
              <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-rosa-50 flex-shrink-0">
                {produto.imageUrl ? (
                  <Image src={produto.imageUrl} alt={produto.name} fill className="object-cover" sizes="48px" />
                ) : (
                  <div className="flex items-center justify-center h-full text-xl">🍬</div>
                )}
              </div>
              <div className="flex-1">
                <p className="font-bold text-gray-800 text-sm">{produto.name}</p>
                <p className="text-xs text-gray-400">{CATEGORY_LABELS[produto.category]}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-rosa-600 text-sm">{formatCurrency(Number(produto.price))}</p>
                <p className="text-xs text-gray-400">Estoque: {produto.stock}</p>
              </div>
              <Plus size={18} className="text-rosa-500 flex-shrink-0" />
            </div>
          ))}
        </div>
      </div>

      {/* Carrinho de venda */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h3 className="font-bold text-gray-800 mb-4">📋 Itens da Venda</h3>

        {/* Alerta de sucesso */}
        {sucesso && (
          <div className="bg-green-50 border border-green-200 rounded-2xl p-4 mb-4">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="text-green-500" size={20} />
              <p className="font-bold text-green-700">Venda registrada! 🎉</p>
            </div>
            <p className="text-sm text-green-600">
              Total: <strong>{formatCurrency(sucesso.totalVenda)}</strong>
            </p>
            <p className="text-sm text-green-600">
              Pontos ganhos: <strong>+{sucesso.pontosGanhos} ⭐</strong>
            </p>
            <p className="text-sm text-green-600">
              Total de pontos: <strong>{sucesso.totalPontos} ⭐</strong>
            </p>
            <button
              onClick={() => setSucesso(null)}
              className="text-xs text-green-500 mt-2 underline"
            >
              Registrar nova venda
            </button>
          </div>
        )}

        {itens.length === 0 && !sucesso ? (
          <div className="text-center py-10 text-gray-400">
            <div className="text-4xl mb-2">🛒</div>
            <p>Clique nos produtos para adicionar</p>
          </div>
        ) : (
          <div className="space-y-3 mb-6">
            {itens.map((item) => (
              <div key={item.productId} className="flex items-center gap-3 p-3 bg-rosa-50 rounded-xl">
                <div className="flex-1">
                  <p className="font-bold text-gray-800 text-sm">{item.produto.name}</p>
                  <p className="text-rosa-600 text-xs font-bold">{formatCurrency(Number(item.produto.price))}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => atualizarQuantidade(item.productId, item.quantity - 1)}
                    className="w-7 h-7 rounded-full bg-white border border-rosa-200 flex items-center justify-center hover:bg-rosa-100"
                  >
                    <Minus size={12} />
                  </button>
                  <span className="font-bold text-gray-800 w-6 text-center">{item.quantity}</span>
                  <button
                    onClick={() => atualizarQuantidade(item.productId, item.quantity + 1)}
                    className="w-7 h-7 rounded-full bg-white border border-rosa-200 flex items-center justify-center hover:bg-rosa-100"
                  >
                    <Plus size={12} />
                  </button>
                </div>

                <p className="font-bold text-gray-700 text-sm w-16 text-right">
                  {formatCurrency(Number(item.produto.price) * item.quantity)}
                </p>

                <button
                  onClick={() => removerItem(item.productId)}
                  className="text-gray-400 hover:text-red-500"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}

        {itens.length > 0 && (
          <>
            <div className="flex items-center justify-between py-3 border-t border-gray-100 mb-4">
              <span className="font-bold text-gray-700">Total da Venda</span>
              <span className="font-display text-2xl text-rosa-600">{formatCurrency(totalVenda)}</span>
            </div>
            <div className="bg-amarelo-50 rounded-xl p-3 mb-4 text-center">
              <p className="text-sm font-bold text-amarelo-700">
                ⭐ Você vai ganhar {Math.floor(totalVenda)} pontos!
              </p>
            </div>
            <button
              onClick={handleRegistrar}
              disabled={loading}
              className="w-full btn-principal py-3 flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading ? "Registrando..." : "✅ Registrar Venda"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}