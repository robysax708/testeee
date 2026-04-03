import { GerenciarProdutos } from "@/components/admin/GerenciarProdutos";
import prisma from "@/lib/prisma";

export const dynamic = 'force-dynamic'

async function getProdutos() {
  return await prisma.product.findMany({
    orderBy: { createdAt: "desc" },
  });
}

export default async function AdminProdutosPage() {
  const produtos = await getProdutos();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-gray-800">🍬 Gerenciar Produtos</h1>
        <p className="text-gray-500">{produtos.length} produtos cadastrados</p>
      </div>
      <GerenciarProdutos produtosIniciais={JSON.parse(JSON.stringify(produtos))} />
    </div>
  );
}