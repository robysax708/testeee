import { RegistrarVendas } from "@/components/vendedor/RegistrarVendas";
import prisma from "@/lib/prisma";

export const dynamic = 'force-dynamic'

async function getProdutos() {
  return await prisma.product.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
  });
}

export default async function VendasPage() {
  const produtos = await getProdutos();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-gray-800">🛒 Registrar Vendas</h1>
        <p className="text-gray-500">Registre os produtos que você vendeu</p>
      </div>
      <RegistrarVendas produtos={JSON.parse(JSON.stringify(produtos))} />
    </div>
  );
}