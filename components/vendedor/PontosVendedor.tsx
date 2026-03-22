"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Star, TrendingUp } from "lucide-react";

export function PontosVendedor() {
  const [pontos, setPontos] = useState(0);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState("");

  useEffect(() => {
    const buscarPontos = async () => {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) return;

      const res = await fetch(`/api/vendedor/pontos?userEmail=${user.email}`);
      if (res.ok) {
        const data = await res.json();
        setPontos(data.pontos || 0);
        setUserName(data.user?.name || user.email?.split("@")[0] || "");
      }
      setLoading(false);
    };

    buscarPontos();
  }, []);

  // Calcula nível baseado nos pontos
  const getNivel = (pontos: number) => {
    if (pontos >= 1000) return { label: "💎 Diamante", cor: "text-blue-600", bg: "bg-blue-50" };
    if (pontos >= 500) return { label: "🥇 Ouro", cor: "text-yellow-600", bg: "bg-yellow-50" };
    if (pontos >= 200) return { label: "🥈 Prata", cor: "text-gray-600", bg: "bg-gray-50" };
    if (pontos >= 50) return { label: "🥉 Bronze", cor: "text-orange-600", bg: "bg-orange-50" };
    return { label: "🌱 Iniciante", cor: "text-green-600", bg: "bg-green-50" };
  };

  const nivel = getNivel(pontos);

  // Próximo nível
  const proximoNivel = () => {
    if (pontos < 50) return { meta: 50, label: "Bronze" };
    if (pontos < 200) return { meta: 200, label: "Prata" };
    if (pontos < 500) return { meta: 500, label: "Ouro" };
    if (pontos < 1000) return { meta: 1000, label: "Diamante" };
    return null;
  };

  const proximo = proximoNivel();
  const progresso = proximo ? Math.min((pontos / proximo.meta) * 100, 100) : 100;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-5xl animate-bounce_sweet">⭐</div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-lg">
      {/* Card principal de pontos */}
      <div className="bg-gradient-to-br from-rosa-500 to-rosa-700 rounded-3xl p-8 text-white text-center shadow-lg">
        <div className="text-6xl mb-4 animate-bounce_sweet">⭐</div>
        <p className="text-white/80 text-sm font-bold uppercase tracking-widest mb-2">
          Seus Pontos
        </p>
        <p className="font-display text-6xl mb-2">{pontos}</p>
        <p className="text-white/80 text-sm">pontos acumulados</p>
      </div>

      {/* Nível atual */}
      <div className={`${nivel.bg} rounded-2xl p-6 border-2 border-opacity-20`}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm font-bold text-gray-500 mb-1">Nível Atual</p>
            <p className={`font-display text-2xl ${nivel.cor}`}>{nivel.label}</p>
          </div>
          <TrendingUp className={nivel.cor} size={32} />
        </div>

        {/* Barra de progresso */}
        {proximo && (
          <div>
            <div className="flex justify-between text-xs text-gray-500 mb-2">
              <span>{pontos} pontos</span>
              <span>Meta: {proximo.meta} pts ({proximo.label})</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-rosa-500 h-3 rounded-full transition-all duration-500"
                style={{ width: `${progresso}%` }}
              />
            </div>
            <p className="text-xs text-gray-500 mt-2 text-center">
              Faltam <strong>{proximo.meta - pontos} pontos</strong> para {proximo.label}!
            </p>
          </div>
        )}

        {!proximo && (
          <p className="text-center font-bold text-blue-600">
            🎉 Você atingiu o nível máximo!
          </p>
        )}
      </div>

      {/* Tabela de níveis */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h3 className="font-bold text-gray-800 mb-4">📊 Tabela de Níveis</h3>
        <div className="space-y-3">
          {[
            { label: "🌱 Iniciante", min: 0, max: 49 },
            { label: "🥉 Bronze", min: 50, max: 199 },
            { label: "🥈 Prata", min: 200, max: 499 },
            { label: "🥇 Ouro", min: 500, max: 999 },
            { label: "💎 Diamante", min: 1000, max: null },
          ].map((n) => (
            <div
              key={n.label}
              className={`flex items-center justify-between p-3 rounded-xl ${
                pontos >= n.min && (n.max === null || pontos <= n.max)
                  ? "bg-rosa-50 border-2 border-rosa-200"
                  : "bg-gray-50"
              }`}
            >
              <span className="font-bold text-sm">{n.label}</span>
              <span className="text-xs text-gray-500">
                {n.max ? `${n.min} - ${n.max} pts` : `${n.min}+ pts`}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}