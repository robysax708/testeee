"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "Senha deve ter no mínimo 6 caracteres"),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");
  const router = useRouter();
  const supabase = createClient();

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setLoading(true);
    setErro("");
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });

      if (error) {
        setErro("Email ou senha incorretos.");
        return;
      }

    window.location.href = "/";
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen gradient-festa flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {["🍬", "🎂", "🧁", "🍫"].map((emoji, i) => (
          <div key={i} className="absolute text-5xl opacity-10 animate-float"
            style={{ left: `${20 + i * 22}%`, top: `${20 + (i % 2) * 50}%`, animationDelay: `${i * 0.5}s` }}>
            {emoji}
          </div>
        ))}
      </div>

      <div className="relative bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3 animate-bounce_sweet">🍬</div>
          <h1 className="font-display text-3xl text-rosa-600">Entrar</h1>
          <p className="text-gray-500 text-sm mt-1">Entre na sua conta DocesFestival</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">📧 Email</label>
            <input {...register("email")} type="email" placeholder="seu@email.com" className="input-festa" />
            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">🔒 Senha</label>
            <div className="relative">
              <input {...register("password")} type={showPassword ? "text" : "password"} placeholder="••••••••" className="input-festa pr-10" />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
          </div>

          {erro && (
            <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">
              {erro}
            </div>
          )}

          <button type="submit" disabled={loading} className="w-full btn-principal py-3 flex items-center justify-center gap-2 disabled:opacity-60">
            {loading ? <span className="animate-spin text-xl">⏳</span> : <LogIn size={18} />}
            {loading ? "Entrando..." : "Entrar"}
          </button>
        </form>

        <p className="text-center text-gray-500 text-sm mt-6">
          Não tem conta?{" "}
          <Link href="/auth/register" className="text-rosa-500 font-bold hover:text-rosa-600">
            Criar conta grátis 🎉
          </Link>
        </p>

        <div className="text-center mt-4">
          <Link href="/" className="text-gray-400 text-xs hover:text-gray-600">← Voltar para o início</Link>
        </div>
      </div>
    </div>
  );
}