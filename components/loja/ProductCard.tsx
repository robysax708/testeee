"use client";

import Image from "next/image";
import { useState } from "react";
import { ShoppingCart, Plus, Minus, Star } from "lucide-react";
import { Product } from "@/types";
import { formatCurrency, CATEGORY_LABELS } from "@/lib/utils";
import { useCartStore } from "@/store/cartStore";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

interface ProductCardProps {
  produto: Product;
}

export function ProductCard({ produto }: ProductCardProps) {
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const { addItem } = useCartStore();
  const router = useRouter();

  const handleAddToCart = async () => {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    router.push("/auth/login");
    return;
  }

  if (produto.stock === 0) return;

  setAdding(true);

  // Envia o userId direto para a API
  const res = await fetch("/api/cart", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ 
      productId: produto.id, 
      quantity,
      userId: user.id,
      userEmail: user.email,
      userName: user.user_metadata?.name,
    }),
  });

  if (res.ok) {
    const data = await res.json();
    useCartStore.getState().setItems(data.items || []);
    useCartStore.getState().openCart();
  }

  setAdding(false);
};

  const categoryColors: Record<string, string> = {
    BOLO: "bg-amarelo-100 text-amarelo-800",
    DOCE: "bg-rosa-100 text-rosa-800",
    SALGADO: "bg-amber-100 text-amber-800",
    BEBIDA: "bg-blue-100 text-blue-800",
    BRIGADEIRO: "bg-orange-100 text-orange-800",
    CUPCAKE: "bg-pink-100 text-pink-800",
    TORTA: "bg-yellow-100 text-yellow-800",
    ESPECIAL: "bg-roxo-100 text-roxo-800",
  };

  return (
    <div className="card-produto group">
      <div className="relative h-48 bg-gradient-doce overflow-hidden">
        {produto.imageUrl ? (
          <Image
            src={produto.imageUrl}
            alt={produto.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 768px) 100vw, 300px"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-6xl animate-bounce_sweet">
            🍬
          </div>
        )}

        {produto.stock === 0 && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="bg-white text-gray-800 font-bold px-3 py-1 rounded-full text-sm">
              Esgotado 😢
            </span>
          </div>
        )}

        <div className="absolute top-3 left-3">
          <span className={`badge-categoria ${categoryColors[produto.category] || "bg-gray-100 text-gray-800"}`}>
            {CATEGORY_LABELS[produto.category]}
          </span>
        </div>

        {produto.sold > 50 && (
          <div className="absolute top-3 right-3 bg-amarelo-400 text-amarelo-900 text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
            <Star size={10} fill="currentColor" />
            Top!
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="font-bold text-gray-800 text-lg leading-tight mb-1 line-clamp-1">
          {produto.name}
        </h3>

        {produto.description && (
          <p className="text-gray-500 text-sm mb-3 line-clamp-2">
            {produto.description}
          </p>
        )}

        <div className="flex items-center justify-between mb-4">
          <span className="font-display text-2xl text-rosa-600">
            {formatCurrency(Number(produto.price))}
          </span>
          <span className="text-xs text-gray-400">
            {produto.stock > 0 ? `${produto.stock} disponíveis` : "Esgotado"}
          </span>
        </div>

        <div className="flex items-center gap-3 mb-3">
          <button
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
            className="w-8 h-8 rounded-full bg-rosa-100 text-rosa-600 flex items-center justify-center hover:bg-rosa-200 transition-colors"
          >
            <Minus size={14} />
          </button>
          <span className="font-bold text-gray-800 w-8 text-center">{quantity}</span>
          <button
            onClick={() => setQuantity(Math.min(produto.stock, quantity + 1))}
            className="w-8 h-8 rounded-full bg-rosa-100 text-rosa-600 flex items-center justify-center hover:bg-rosa-200 transition-colors"
          >
            <Plus size={14} />
          </button>
        </div>

        <button
          onClick={handleAddToCart}
          disabled={produto.stock === 0 || adding}
          className="w-full btn-principal flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {adding ? <span className="animate-spin">⏳</span> : <ShoppingCart size={16} />}
          {adding ? "Adicionando..." : "Adicionar ao Carrinho"}
        </button>
      </div>
    </div>
  );
}