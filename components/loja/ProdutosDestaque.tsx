"use client";

import { Product } from "@/types";
import { ProductCard } from "./ProductCard";

interface Props {
  produtos: Product[];
}

export function ProdutosDestaque({ produtos }: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {produtos.map((produto) => (
        <ProductCard key={produto.id} produto={produto} />
      ))}
    </div>
  );
}