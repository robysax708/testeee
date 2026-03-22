"use client";

import { useState, useMemo } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { Product, Category } from "@/types";
import { CATEGORY_LABELS } from "@/lib/utils";
import { ProductCard } from "./ProductCard";

interface Props {
  produtos: Product[];
}

type SortOption = "popular" | "price_asc" | "price_desc" | "name";

const CATEGORIAS = ["TODOS", ...Object.values(Category)] as const;

export function CatalogContent({ produtos }: Props) {
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState<string>("TODOS");
  const [ordenacao, setOrdenacao] = useState<SortOption>("popular");

  const produtosFiltrados = useMemo(() => {
    let filtrados = [...produtos];

    if (busca) {
      const termoBusca = busca.toLowerCase();
      filtrados = filtrados.filter(
        (p) =>
          p.name.toLowerCase().includes(termoBusca) ||
          p.description?.toLowerCase().includes(termoBusca)
      );
    }

    if (categoria !== "TODOS") {
      filtrados = filtrados.filter((p) => p.category === categoria);
    }

    switch (ordenacao) {
      case "popular":
        filtrados.sort((a, b) => b.sold - a.sold);
        break;
      case "price_asc":
        filtrados.sort((a, b) => Number(a.price) - Number(b.price));
        break;
      case "price_desc":
        filtrados.sort((a, b) => Number(b.price) - Number(a.price));
        break;
      case "name":
        filtrados.sort((a, b) => a.name.localeCompare(b.name));
        break;
    }

    return filtrados;
  }, [produtos, busca, categoria, ordenacao]);

  return (
    <div>
      <div className="bg-white rounded-2xl shadow-sm border border-rosa-100 p-4 mb-8">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Buscar doces, bolos, salgados..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-rosa-100 focus:border-rosa-400 focus:outline-none font-body"
            />
          </div>

          <select
            value={ordenacao}
            onChange={(e) => setOrdenacao(e.target.value as SortOption)}
            className="px-4 py-3 rounded-xl border-2 border-rosa-100 focus:border-rosa-400 focus:outline-none font-body bg-white"
          >
            <option value="popular">🌟 Mais Populares</option>
            <option value="price_asc">💰 Menor Preço</option>
            <option value="price_desc">💎 Maior Preço</option>
            <option value="name">🔤 A-Z</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-2 mt-4">
          {CATEGORIAS.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoria(cat)}
              className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${
                categoria === cat
                  ? "bg-rosa-500 text-white shadow-md"
                  : "bg-rosa-50 text-rosa-600 hover:bg-rosa-100"
              }`}
            >
              {CATEGORY_LABELS[cat] || cat}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2 mb-6">
        <SlidersHorizontal size={16} className="text-gray-400" />
        <span className="text-gray-500 text-sm">
          {produtosFiltrados.length} produto{produtosFiltrados.length !== 1 ? "s" : ""} encontrado{produtosFiltrados.length !== 1 ? "s" : ""}
        </span>
      </div>

      {produtosFiltrados.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {produtosFiltrados.map((produto) => (
            <ProductCard key={produto.id} produto={produto} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">🔍</div>
          <h3 className="font-display text-2xl text-gray-500 mb-2">Nenhum produto encontrado</h3>
          <p className="text-gray-400">Tente buscar por outros termos ou limpar os filtros</p>
          <button
            onClick={() => { setBusca(""); setCategoria("TODOS"); }}
            className="btn-principal mt-4 inline-block"
          >
            Limpar Filtros
          </button>
        </div>
      )}
    </div>
  );
}