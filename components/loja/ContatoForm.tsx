"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Send } from "lucide-react";

const TIPOS = [
  { value: "SUGESTAO_PRODUTO", label: "🍬 Sugestão de Novo Produto" },
  { value: "SUGESTAO_EVENTO", label: "🎉 Sugestão de Evento" },
  { value: "DUVIDA", label: "❓ Dúvida Geral" },
  { value: "RECLAMACAO", label: "😢 Reclamação" },
  { value: "PARCERIA", label: "🤝 Parceria" },
];

const contatoSchema = z.object({
  nome: z.string().min(2, "Nome obrigatório"),
  email: z.string().email("Email inválido"),
  telefone: z.string().optional(),
  tipo: z.string().min(1, "Selecione um tipo"),
  mensagem: z.string().min(10, "Mensagem deve ter no mínimo 10 caracteres"),
});

type ContatoForm = z.infer<typeof contatoSchema>;

export function ContatoForm() {
  const [loading, setLoading] = useState(false);
  const [sucesso, setSucesso] = useState(false);
  const [erro, setErro] = useState("");

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ContatoForm>({
    resolver: zodResolver(contatoSchema),
  });

  const onSubmit = async (data: ContatoForm) => {
    setLoading(true);
    setErro("");
    try {
      const res = await fetch("/api/contato", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (!res.ok) {
        setErro(result.error || "Erro ao enviar mensagem");
        return;
      }

      setSucesso(true);
      reset();
      setTimeout(() => setSucesso(false), 5000);
    } catch {
      setErro("Erro ao enviar mensagem. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-md border border-rosa-100 p-8">
      {sucesso ? (
        <div className="text-center py-10">
          <div className="text-6xl mb-4 animate-bounce_sweet">🎉</div>
          <h2 className="font-display text-2xl text-rosa-600 mb-2">Mensagem enviada!</h2>
          <p className="text-gray-500">Obrigado pelo contato! Responderemos em breve 😊</p>
          <button onClick={() => setSucesso(false)} className="btn-principal mt-6 inline-block">
            Enviar outra mensagem
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">👤 Nome *</label>
              <input {...register("nome")} type="text" placeholder="Seu nome" className="input-festa" />
              {errors.nome && <p className="text-red-500 text-xs mt-1">{errors.nome.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">📧 Email *</label>
              <input {...register("email")} type="email" placeholder="seu@email.com" className="input-festa" />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">📱 WhatsApp (opcional)</label>
            <input {...register("telefone")} type="tel" placeholder="(11) 99999-9999" className="input-festa" />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">📋 Tipo de mensagem *</label>
            <select {...register("tipo")} className="input-festa">
              <option value="">Selecione...</option>
              {TIPOS.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
            {errors.tipo && <p className="text-red-500 text-xs mt-1">{errors.tipo.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">💬 Mensagem *</label>
            <textarea
              {...register("mensagem")}
              placeholder="Escreva sua mensagem aqui..."
              className="input-festa resize-none h-32"
              maxLength={500}
            />
            {errors.mensagem && <p className="text-red-500 text-xs mt-1">{errors.mensagem.message}</p>}
          </div>

          {erro && <p className="text-red-500 text-sm bg-red-50 p-3 rounded-xl">{erro}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-principal py-3 flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? "Enviando..." : <><Send size={18} /> Enviar Mensagem</>}
          </button>
        </form>
      )}
    </div>
  );
}