import { GerenciarPedidos } from "@/components/admin/GerenciarPedidos";
import prisma from "@/lib/prisma";

export const dynamic = 'force-dynamic'

async function getPedidos() {
  return await prisma.order.findMany({
    include: {
      user: { select: { name: true, email: true, phone: true } },
      items: { include: { product: { select: { name: true, imageUrl: true } } } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export default async function AdminPedidosPage() {
  const pedidos = await getPedidos();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-gray-800">📦 Gerenciar Pedidos</h1>
        <p className="text-gray-500">{pedidos.length} pedidos no total</p>
      </div>
      <GerenciarPedidos pedidosIniciais={JSON.parse(JSON.stringify(pedidos))} />
    </div>
  );
}