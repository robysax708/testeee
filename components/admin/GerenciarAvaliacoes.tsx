"use client";

import { useState } from "react";
import { Star, Check, X, Eye } from "lucide-react";
import { formatDate } from "@/lib/utils";
import Image from "next/image";

interface Review {
  id: string;
  rating: number;
  comment: string;
  imageUrl: string | null;
  status: string;
  createdAt: string;
  user: { name: string | null; email: string };
}

interface Props { avaliacoesIniciais: Review[]; }

export function GerenciarAvaliacoes({ avaliacoesIniciais }: Props) {
  const [avaliacoes, setAvaliacoes] = useState(avaliacoesIniciais);
  const [filtro, setFiltro] = useState("PENDENTE");
  const [imagemAberta, setImagemAberta] = useState<string | null>(null);

  const avaliacoesFiltradas = filtro === "TODOS"
    ? avaliacoes
    : avaliacoes.filter((a) => a.status === filtro);

  const atualizarStatus = async (reviewId: string, status: string) => {
    const res = await fetch("/api/admin/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reviewId, status }),
    });

    if (res.ok) {
      setAvaliacoes(avaliacoes.map((a) =>
        a.id === reviewId ? { ...a, status } : a
      ));
    }
  };

  const statusColors: Record<string, string> = {
    PENDENTE: "bg-yellow-100 text-yellow-800",
    APROVADO: "bg-green-100 text-green-800",
    REJEITADO: "bg-red-100 text-red-800",
  };

  return (
    <div>
      {/* Filtros */}
      <div className="flex flex-wrap gap-2 mb-6">
        {["TODOS", "PENDENTE", "APROVADO", "REJEITADO"].map((s) => (
          <button key={s} onClick={() => setFiltro(s)}
            className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${filtro === s ? "bg-rosa-500 text-white" : "bg-gray-100 text-gray-600"}`}>
            {s === "TODOS" ? "Todos" : s === "PENDENTE" ? "⏳ Pendentes" : s === "APROVADO" ? "✅ Aprovadas" : "❌ Rejeitadas"}
            {" "}({s === "TODOS" ? avaliacoes.length : avaliacoes.filter((a) => a.status === s).length})
          </button>
        ))}
      </div>

      {/* Lista */}
      <div className="space-y-4">
        {avaliacoesFiltradas.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <div className="text-5xl mb-3">💬</div>
            <p>Nenhuma avaliação encontrada</p>
          </div>
        ) : (
          avaliacoesFiltradas.map((avaliacao) => (
            <div key={avaliacao.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3 flex-1">
                  <div className="w-10 h-10 rounded-full bg-rosa-500 flex items-center justify-center text-white font-bold flex-shrink-0">
                    {(avaliacao.user.name || avaliacao.user.email).charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-bold text-gray-800 text-sm">
                        {avaliacao.user.name || avaliacao.user.email.split("@")[0]}
                      </p>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${statusColors[avaliacao.status]}`}>
                        {avaliacao.status}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400">{formatDate(avaliacao.createdAt)}</p>
                    <div className="flex mt-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} size={14} className={avaliacao.rating >= s ? "text-amarelo-400 fill-amarelo-400" : "text-gray-200"} />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Botões de ação */}
                <div className="flex gap-2 flex-shrink-0">
                  {avaliacao.status !== "APROVADO" && (
                    <button onClick={() => atualizarStatus(avaliacao.id, "APROVADO")}
                      className="flex items-center gap-1 bg-green-500 hover:bg-green-600 text-white font-bold text-xs px-3 py-2 rounded-xl">
                      <Check size={14} /> Aprovar
                    </button>
                  )}
                  {avaliacao.status !== "REJEITADO" && (
                    <button onClick={() => atualizarStatus(avaliacao.id, "REJEITADO")}
                      className="flex items-center gap-1 bg-red-100 hover:bg-red-200 text-red-600 font-bold text-xs px-3 py-2 rounded-xl">
                      <X size={14} /> Rejeitar
                    </button>
                  )}
                </div>
              </div>

              {/* Comentário */}
              <p className="text-gray-600 text-sm mt-3 leading-relaxed">{avaliacao.comment}</p>

              {/* Imagem */}
              {avaliacao.imageUrl && (
                <div className="mt-3">
                  <button onClick={() => setImagemAberta(avaliacao.imageUrl!)}
                    className="flex items-center gap-2 text-rosa-500 hover:text-rosa-600 text-sm font-bold">
                    <Eye size={16} /> Ver foto do cliente
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Modal de imagem */}
      {imagemAberta && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4" onClick={() => setImagemAberta(null)}>
          <div className="relative max-w-2xl w-full">
            <button onClick={() => setImagemAberta(null)} className="absolute -top-10 right-0 text-white font-bold text-lg">✕ Fechar</button>
            <Image src={imagemAberta} alt="Foto do cliente" width={800} height={600} className="rounded-2xl object-contain w-full" />
          </div>
        </div>
      )}
    </div>
  );
}