"use client";

import { useState, useEffect, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { formatDate } from "@/lib/utils";
import { Star, ImagePlus, X } from "lucide-react";
import Image from "next/image";

interface Review {
  id: string; rating: number; comment: string;
  imageUrl: string | null; createdAt: string;
  user: { name: string | null; email: string };
}

export function Reviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/reviews").then((res) => res.json()).then((data) => setReviews(data.reviews || []));
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => setUser(user));
  }, []);

  const handleImagem = (file: File) => {
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) { setErro("Selecione uma avaliação!"); return; }
    if (!comment.trim()) { setErro("Escreva um comentário!"); return; }
    if (!user) { setErro("Faça login para comentar!"); return; }

    setLoading(true);
    setErro("");
    try {
      let imageUrl = null;

      // Upload da imagem se houver
      if (imageFile) {
        const reader = new FileReader();
        imageUrl = await new Promise<string>((resolve) => {
          reader.onload = (e) => resolve(e.target?.result as string);
          reader.readAsDataURL(imageFile);
        });
      }

      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating, comment, imageUrl,
          userId: user.id, userEmail: user.email,
          userName: user.user_metadata?.name,
        }),
      });

      const data = await res.json();
      if (!res.ok) { setErro(data.error || "Erro ao enviar"); return; }

      setComment(""); setRating(0); setImageFile(null); setImagePreview("");
      setSucesso(true);
      setTimeout(() => setSucesso(false), 5000);
    } catch { setErro("Erro ao enviar avaliação"); }
    finally { setLoading(false); }
  };

  const mediaAvaliacoes = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : "0";

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4 max-w-3xl">
        <div className="text-center mb-10">
          <h2 className="font-display text-4xl text-rosa-600 mb-2">💬 Avaliações</h2>
          <div className="flex items-center justify-center gap-2">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} size={20} className={Number(mediaAvaliacoes) >= s ? "text-amarelo-500 fill-amarelo-500" : "text-gray-300"} />
              ))}
            </div>
            <span className="font-bold text-gray-700">{mediaAvaliacoes}</span>
            <span className="text-gray-400 text-sm">({reviews.length} avaliações)</span>
          </div>
        </div>

        {/* Formulário */}
        {user ? (
          <div className="bg-rosa-50 rounded-2xl p-6 mb-8 border border-rosa-100">
            <h3 className="font-bold text-gray-800 mb-4">✍️ Deixe sua avaliação</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <p className="text-sm font-bold text-gray-700 mb-2">Sua nota:</p>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button key={s} type="button" onClick={() => setRating(s)}
                      onMouseEnter={() => setHoverRating(s)} onMouseLeave={() => setHoverRating(0)}
                      className="transition-transform hover:scale-110">
                      <Star size={32} className={(hoverRating || rating) >= s ? "text-amarelo-400 fill-amarelo-400" : "text-gray-300"} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-sm font-bold text-gray-700 mb-2">Seu comentário:</p>
                <textarea value={comment} onChange={(e) => setComment(e.target.value)}
                  placeholder="Conte sua experiência com nossos produtos... 🍬"
                  className="input-festa resize-none h-24" maxLength={300} />
                <p className="text-xs text-gray-400 text-right">{comment.length}/300</p>
              </div>

              {/* Upload de foto */}
              <div>
                <p className="text-sm font-bold text-gray-700 mb-2">📸 Foto (opcional):</p>
                {imagePreview ? (
                  <div className="relative inline-block">
                    <Image src={imagePreview} alt="Preview" width={200} height={150} className="rounded-xl object-cover" />
                    <button type="button" onClick={() => { setImageFile(null); setImagePreview(""); }}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center">
                      <X size={12} />
                    </button>
                  </div>
                ) : (
                  <div onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-rosa-200 rounded-xl p-4 text-center cursor-pointer hover:border-rosa-400 hover:bg-rosa-50 transition-all">
                    <ImagePlus className="mx-auto text-rosa-300 mb-1" size={24} />
                    <p className="text-sm text-gray-500">Clique para adicionar uma foto</p>
                  </div>
                )}
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleImagem(e.target.files[0])} />
              </div>

              {erro && <p className="text-red-500 text-sm bg-red-50 p-3 rounded-xl">{erro}</p>}
              {sucesso && (
                <div className="bg-green-50 border border-green-200 p-3 rounded-xl">
                  <p className="text-green-600 text-sm font-bold">✅ Avaliação enviada!</p>
                  <p className="text-green-500 text-xs mt-1">Sua avaliação será exibida após aprovação do admin. 😊</p>
                </div>
              )}

              <button type="submit" disabled={loading} className="btn-principal flex items-center gap-2 disabled:opacity-60">
                {loading ? "Enviando..." : "Enviar Avaliação ⭐"}
              </button>
            </form>
          </div>
        ) : (
          <div className="bg-rosa-50 rounded-2xl p-6 mb-8 text-center border border-rosa-100">
            <p className="text-gray-600 mb-3">Faça login para deixar sua avaliação! 😊</p>
            <a href="/auth/login" className="btn-principal inline-block">Fazer Login</a>
          </div>
        )}

        {/* Galeria de avaliações aprovadas */}
        <div className="space-y-4">
          {reviews.length === 0 ? (
            <div className="text-center py-10 text-gray-400">
              <div className="text-5xl mb-3">💬</div>
              <p>Nenhuma avaliação ainda. Seja o primeiro! 🌟</p>
            </div>
          ) : (
            reviews.map((review) => (
              <div key={review.id} className="bg-white rounded-2xl border border-rosa-100 p-5 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-rosa-500 flex items-center justify-center text-white font-bold text-sm">
                      {(review.user.name || review.user.email).charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-bold text-gray-800 text-sm">
                        {review.user.name || review.user.email.split("@")[0]}
                      </p>
                      <p className="text-xs text-gray-400">{formatDate(review.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} size={16} className={review.rating >= s ? "text-amarelo-400 fill-amarelo-400" : "text-gray-200"} />
                    ))}
                  </div>
                </div>
                <p className="text-gray-600 text-sm leading-relaxed">{review.comment}</p>

                {/* Foto da avaliação */}
                {review.imageUrl && (
                  <div className="mt-3">
                    <Image src={review.imageUrl} alt="Foto do cliente" width={300} height={200} className="rounded-xl object-cover max-h-48 w-auto" />
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}