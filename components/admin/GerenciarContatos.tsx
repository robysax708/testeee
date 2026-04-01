"use client";

import { useState } from "react";
import { formatDate } from "@/lib/utils";
import { Mail, Phone, Check } from "lucide-react";

interface Contato {
  id: string;
  nome: string;
  email: string;
  telefone: string | null;
  tipo: string;
  mensagem: string;
  status: string;
  createdAt: string;
}

interface Props { contatosIniciais: Contato[]; }

const TIPO_LABELS: Record<string, string> = {
  SUGESTAO_PRODUTO: "🍬 Sugestão de Produto",
  SUGESTAO_EVENTO: "🎉 Sugestão de Evento",
  DUVIDA: "❓ Dúvida",
  RECLAMACAO: "😢 Reclamação",
  PARCERIA: "🤝 Parceria",
};

const STATUS_COLORS: Record<string, string> = {
  NOVO: "bg-red-100 text-red-700",
  LIDO: "bg-yellow-100 text-yellow-700",
  RESPONDIDO: "bg-green-100 text-green-700",
};

export function GerenciarContatos({ contatosIniciais }: Props) {
  const [contatos, setContatos] = useState(contatosIniciais);
  const [filtro, setFiltro] = useState("TODOS");
  const [expandido, setExpandido] = useState<string | null>(null);

  const contatosFiltrados = filtro === "TODOS"
    ? contatos
    : contatos.filter((c) => c.status === filtro);

  const atualizarStatus = async (contatoId: string, status: string) => {
    const res = await fetch("/api/admin/contato", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contatoId, status }),
    });

    if (res.ok) {
      setContatos(contatos.map((c) => c.id === contatoId ? { ...c, status } : c));
    }
  };

  return (
    <div>
      {/* Filtros */}
      <div className="flex flex-wrap gap-2 mb-6">
        {["TODOS", "NOVO", "LIDO", "RESPONDIDO"].map((s) => (
          <button key={s} onClick={() => setFiltro(s)}
            className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${filtro === s ? "bg-rosa-500 text-white" : "bg-gray-100 text-gray-600"}`}>
            {s === "TODOS" ? "Todos" : s === "NOVO" ? "🔴 Novos" : s === "LIDO" ? "🟡 Lidos" : "✅ Respondidos"}
            {" "}({s === "TODOS" ? contatos.length : contatos.filter((c) => c.status === s).length})
          </button>
        ))}
      </div>

      {/* Lista */}
      <div className="space-y-4">
        {contatosFiltrados.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <div className="text-5xl mb-3">💌</div>
            <p>Nenhuma mensagem encontrada</p>
          </div>
        ) : (
          contatosFiltrados.map((contato) => (
            <div key={contato.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <p className="font-bold text-gray-800">{contato.nome}</p>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${STATUS_COLORS[contato.status]}`}>
                        {contato.status}
                      </span>
                      <span className="text-xs bg-rosa-100 text-rosa-700 font-bold px-2 py-0.5 rounded-full">
                        {TIPO_LABELS[contato.tipo]}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-gray-400">
                      <span className="flex items-center gap-1"><Mail size={12} />{contato.email}</span>
                      {contato.telefone && <span className="flex items-center gap-1"><Phone size={12} />{contato.telefone}</span>}
                      <span>{formatDate(contato.createdAt)}</span>
                    </div>
                  </div>

                  <div className="flex gap-2 flex-shrink-0">
                    {contato.status === "NOVO" && (
                      <button onClick={() => atualizarStatus(contato.id, "LIDO")}
                        className="bg-yellow-100 hover:bg-yellow-200 text-yellow-700 font-bold text-xs px-3 py-2 rounded-xl">
                        👁️ Marcar Lido
                      </button>
                    )}
                    {contato.status !== "RESPONDIDO" && (
                      <button onClick={() => atualizarStatus(contato.id, "RESPONDIDO")}
                        className="flex items-center gap-1 bg-green-500 hover:bg-green-600 text-white font-bold text-xs px-3 py-2 rounded-xl">
                        <Check size={14} /> Respondido
                      </button>
                    )}
                  </div>
                </div>

                {/* Mensagem */}
                <div className={`mt-3 ${expandido === contato.id ? "" : "line-clamp-2"}`}>
                  <p className="text-gray-600 text-sm leading-relaxed">{contato.mensagem}</p>
                </div>
                {contato.mensagem.length > 100 && (
                  <button onClick={() => setExpandido(expandido === contato.id ? null : contato.id)}
                    className="text-rosa-500 text-xs font-bold mt-1 hover:underline">
                    {expandido === contato.id ? "Ver menos" : "Ver mais"}
                  </button>
                )}

                {/* Botão responder via WhatsApp */}
                {contato.telefone && (
                  <a
                    href={`https://wa.me/55${contato.telefone.replace(/\D/g, "")}?text=${encodeURIComponent(`Olá ${contato.nome}! 😊\n\nRecebemos sua mensagem sobre: ${TIPO_LABELS[contato.tipo]}\n\nEstamos entrando em contato para responder sua solicitação!\n\n*DocesFestival ETEC* 🍬`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white font-bold text-xs px-3 py-2 rounded-xl mt-3 transition-all"
                 >
                    📱 Responder via WhatsApp
                  </a>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}