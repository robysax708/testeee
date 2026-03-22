"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { calcularCountdown } from "@/lib/utils";

const DATA_EVENTO = new Date("2024-12-15T10:00:00");

export function HeroBanner() {
  const [countdown, setCountdown] = useState({ dias: 0, horas: 0, minutos: 0, segundos: 0 });

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(calcularCountdown(DATA_EVENTO));
    }, 1000);
    setCountdown(calcularCountdown(DATA_EVENTO));
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative overflow-hidden min-h-[600px] flex items-center">
      <div className="absolute inset-0 gradient-festa opacity-90" />

      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {["🍬", "🎂", "🧁", "🍫", "🎉", "⭐", "🌸", "🍰"].map((emoji, i) => (
          <div
            key={i}
            className="absolute text-4xl animate-float opacity-30"
            style={{
              left: `${10 + i * 12}%`,
              top: `${15 + (i % 3) * 25}%`,
              animationDelay: `${i * 0.4}s`,
              animationDuration: `${3 + (i % 2)}s`,
            }}
          >
            {emoji}
          </div>
        ))}
      </div>

      <div className="relative container mx-auto px-4 py-20 text-white text-center">
        <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 text-sm font-bold mb-6 border border-white/30">
          <span className="animate-bounce_sweet">🎉</span>
          Festival de Doces ETEC 2024
        </div>

        <h1 className="font-display text-5xl md:text-7xl mb-4 leading-tight drop-shadow-lg">
          DocesFestival
          <br />
          <span className="text-amarelo-300">ETEC</span>
        </h1>

        <p className="text-xl md:text-2xl text-white/90 mb-8 max-w-2xl mx-auto font-body">
          Os melhores doces e salgados, feitos com 💖 pelos nossos alunos.
          <br />Encomende agora e celebre com sabor!
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
          <Link href="/catalogo" className="bg-white text-rosa-600 font-bold text-lg px-8 py-4 rounded-2xl hover:bg-rosa-50 transition-all shadow-lg hover:shadow-xl hover:-translate-y-1 active:scale-95">
            🛍️ Ver Catálogo
          </Link>
          <Link href="/auth/register" className="bg-white/20 backdrop-blur-sm text-white font-bold text-lg px-8 py-4 rounded-2xl border-2 border-white/40 hover:bg-white/30 transition-all">
            ✨ Criar Conta Grátis
          </Link>
        </div>

        <div className="bg-black/20 backdrop-blur-sm rounded-3xl p-6 inline-block border border-white/20">
          <p className="text-white/80 text-sm font-bold mb-4 uppercase tracking-widest">
            ⏰ Próximo Festival em:
          </p>
          <div className="flex items-center gap-3">
            {[
              { valor: countdown.dias, label: "Dias" },
              { valor: countdown.horas, label: "Horas" },
              { valor: countdown.minutos, label: "Min" },
              { valor: countdown.segundos, label: "Seg" },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="countdown-box">
                  <div className="font-display text-3xl md:text-4xl text-amarelo-300">
                    {String(item.valor).padStart(2, "0")}
                  </div>
                  <div className="text-xs text-white/70 font-bold mt-1">{item.label}</div>
                </div>
                {i < 3 && (
                  <span className="font-display text-2xl text-amarelo-300 animate-pulse">:</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}