"use client";

import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Edit2, Trash2, X, ImagePlus } from "lucide-react";
import { Product, Category } from "@/types";
import { formatCurrency, CATEGORY_LABELS } from "@/lib/utils";
import Image from "next/image";

const produtoSchema = z.object({
  name: z.string().min(2, "Nome obrigatório"),
  description: z.string().optional(),
  price: z.string().min(1, "Preço obrigatório"),
  stock: z.string().min(1, "Estoque obrigatório"),
  category: z.nativeEnum(Category),
  imageUrl: z.string().optional(),
  active: z.boolean().default(true),
});

type ProdutoForm = z.infer<typeof produtoSchema>;

interface Props {
  produtosIniciais: Product[];
}

export function GerenciarProdutos({ produtosIniciais }: Props) {
  const [produtos, setProdutos] = useState(produtosIniciais);
  const [modalAberto, setModalAberto] = useState(false);
  const [editando, setEditando] = useState<Product | null>(null);
  const [loading, setLoading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");
  const [erro, setErro] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<ProdutoForm>({
    resolver: zodResolver(produtoSchema),
    defaultValues: { active: true },
  });

  const abrirModal = (produto?: Product) => {
    if (produto) {
      setEditando(produto);
      reset({
        name: produto.name,
        description: produto.description || "",
        price: produto.price.toString(),
        stock: produto.stock.toString(),
        category: produto.category as Category,
        imageUrl: produto.imageUrl || "",
        active: produto.active,
      });
      setPreviewUrl(produto.imageUrl || "");
    } else {
      setEditando(null);
      reset({ active: true });
      setPreviewUrl("");
    }
    setErro("");
    setModalAberto(true);
  };

  const handleUpload = async (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const url = e.target?.result as string;
      setPreviewUrl(url);
      setValue("imageUrl", url);
    };
    reader.readAsDataURL(file);
  };

  const onSubmit = async (data: ProdutoForm) => {
    setLoading(true);
    setErro("");
    try {
      const url = editando ? `/api/products/${editando.id}` : "/api/products";
      const method = editando ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error("Erro ao salvar");

      const { product } = await res.json();

      if (editando) {
        setProdutos(produtos.map((p) => p.id === editando.id ? product : p));
      } else {
        setProdutos([product, ...produtos]);
      }

      setModalAberto(false);
    } catch {
      setErro("Erro ao salvar produto. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const toggleAtivo = async (produto: Product) => {
    const res = await fetch(`/api/products/${produto.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...produto, active: !produto.active }),
    });
    if (res.ok) {
      setProdutos(produtos.map((p) => p.id === produto.id ? { ...p, active: !p.active } : p));
    }
  };

 const deletar = async (id: string) => {
  if (!confirm("Tem certeza que deseja remover este produto permanentemente?")) return;
  const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
  if (res.ok) {
    setProdutos(produtos.filter((p) => p.id !== id));
  }
};

  return (
    <div>
      <div className="flex justify-end mb-6">
        <button onClick={() => abrirModal()} className="btn-principal flex items-center gap-2">
          <Plus size={18} /> Novo Produto
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-rosa-50 border-b border-rosa-100">
                <th className="text-left p-4 font-bold text-gray-700 text-sm">Produto</th>
                <th className="text-left p-4 font-bold text-gray-700 text-sm">Categoria</th>
                <th className="text-right p-4 font-bold text-gray-700 text-sm">Preço</th>
                <th className="text-right p-4 font-bold text-gray-700 text-sm">Estoque</th>
                <th className="text-center p-4 font-bold text-gray-700 text-sm">Status</th>
                <th className="text-center p-4 font-bold text-gray-700 text-sm">Ações</th>
              </tr>
            </thead>
            <tbody>
              {produtos.map((produto) => (
                <tr key={produto.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-rosa-50 flex-shrink-0">
                        {produto.imageUrl ? (
                          <Image src={produto.imageUrl} alt={produto.name} fill className="object-cover" sizes="40px" />
                        ) : (
                          <div className="flex items-center justify-center h-full text-lg">🍬</div>
                        )}
                      </div>
                      <div>
                        <p className="font-bold text-gray-800 text-sm">{produto.name}</p>
                        <p className="text-xs text-gray-400">{produto.sold} vendidos</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-sm text-gray-600">{CATEGORY_LABELS[produto.category]}</td>
                  <td className="p-4 text-right font-bold text-rosa-600">{formatCurrency(Number(produto.price))}</td>
                  <td className="p-4 text-right">
                    <span className={`font-bold ${produto.stock <= 5 ? "text-red-500" : "text-gray-700"}`}>{produto.stock}</span>
                  </td>
                  <td className="p-4 text-center">
                    <button onClick={() => toggleAtivo(produto)}>
                      <span className={`text-xs font-bold px-2 py-1 rounded-full ${produto.active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                        {produto.active ? "Ativo" : "Inativo"}
                      </span>
                    </button>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center justify-center gap-2">
                      <button onClick={() => abrirModal(produto)} className="p-2 rounded-lg hover:bg-rosa-50 text-gray-500 hover:text-rosa-500">
                        <Edit2 size={15} />
                      </button>
                      <button onClick={() => deletar(produto.id)} className="p-2 rounded-lg hover:bg-red-50 text-gray-500 hover:text-red-500">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalAberto && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="font-display text-xl text-gray-800">
                {editando ? "✏️ Editar Produto" : "➕ Novo Produto"}
              </h2>
              <button onClick={() => setModalAberto(false)} className="p-2 rounded-xl hover:bg-gray-100">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">📸 Imagem</label>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-rosa-200 rounded-xl p-4 text-center cursor-pointer hover:border-rosa-400 hover:bg-rosa-50 transition-all"
                >
                  {previewUrl ? (
                    <div className="relative h-32 mx-auto">
                      <Image src={previewUrl} alt="Preview" fill className="object-contain rounded-lg" sizes="400px" />
                    </div>
                  ) : (
                    <div>
                      <ImagePlus className="mx-auto text-rosa-300 mb-2" size={32} />
                      <p className="text-sm text-gray-500">Clique para adicionar imagem</p>
                    </div>
                  )}
                </div>
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])} />
                <input {...register("imageUrl")} type="hidden" />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Nome *</label>
                <input {...register("name")} className="input-festa" placeholder="Ex: Brigadeiro Especial" />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Descrição</label>
                <textarea {...register("description")} className="input-festa resize-none h-20" placeholder="Descreva o produto..." />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Preço (R$) *</label>
                  <input {...register("price")} type="number" step="0.01" className="input-festa" placeholder="0,00" />
                  {errors.price && <p className="text-red-500 text-xs mt-1">{errors.price.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Estoque *</label>
                  <input {...register("stock")} type="number" className="input-festa" placeholder="0" />
                  {errors.stock && <p className="text-red-500 text-xs mt-1">{errors.stock.message}</p>}
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">Categoria *</label>
                <select {...register("category")} className="input-festa">
                  {Object.values(Category).map((cat) => (
                    <option key={cat} value={cat}>{CATEGORY_LABELS[cat]}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <input {...register("active")} type="checkbox" id="active" className="w-4 h-4" />
                <label htmlFor="active" className="text-sm font-bold text-gray-700">Produto ativo</label>
              </div>

              {erro && <p className="text-red-500 text-sm bg-red-50 p-3 rounded-xl">{erro}</p>}

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModalAberto(false)} className="flex-1 py-3 border-2 border-gray-200 rounded-xl font-bold text-gray-600 hover:bg-gray-50">
                  Cancelar
                </button>
                <button type="submit" disabled={loading} className="flex-1 btn-principal py-3 disabled:opacity-60">
                  {loading ? "Salvando..." : editando ? "Salvar" : "Criar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}