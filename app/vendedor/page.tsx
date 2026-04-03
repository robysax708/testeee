import prisma from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import { VendedorCharts } from "@/components/vendedor/VendedorCharts";

export const dynamic = 'force-dynamic'

async function getStats() {
  const [totalPedidos, vendas, top5, pedidosRecentes] = await Promise.all([
    prisma.order.count({
      where: { status: { in: ["PAGO", "PREPARANDO", "ENVIADO", "ENTREGUE"] } },
    }),
    prisma.order.aggregate({
      _sum: { total: true },
      where: { status: { in: ["PAGO", "PREPARANDO", "ENVIADO", "ENTREGUE"] } },
    }),
    prisma.product.findMany({
      select: { name: true, sold: true, price: true },
      orderBy: { sold: "desc" },
      take: 5,
    }),
    prisma.order.findMany({
      include: {
        user: { select: { name: true, email: true } },
        items: { include: { product: { select: { name: true } } } },
      },
      orderBy: { createdAt: "desc" },
      take: 10,
      where: { status: { in: ["PAGO", "PREPARANDO", "ENVIADO", "ENTREGUE"] } },
    }),
  ]);

  return {
    totalPedidos,
    totalVendas: Number(vendas._sum.total || 0),
    top5: top5.map((p) => ({
      name: p.name,
      sold: p.sold,
      revenue: p.sold * Number(p.price),
    })),
    pedidosRecentes: JSON.parse(JSON.stringify(pedidosRecentes)),
  };
}

export default async function VendedorPage() {
  const stats = await getStats();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl text-gray-800">📊 Meu Dashboard</h1>
        <p className="text-gray-500">Acompanhe suas vendas e lucros</p>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white border-2 border-rosa-200 rounded-2xl p-4">
          <div className="text-3xl mb-2">💰</div>
          <p className="font-display text-2xl text-rosa-600">{formatCurrency(stats.totalVendas)}</p>
          <p className="text-gray-500 text-sm font-medium">Total Vendido</p>
        </div>
        <div className="bg-white border-2 border-green-200 rounded-2xl p-4">
          <div className="text-3xl mb-2">📦</div>
          <p className="font-display text-2xl text-green-600">{stats.totalPedidos}</p>
          <p className="text-gray-500 text-sm font-medium">Pedidos Pagos</p>
        </div>
      </div>

      {/* Gráficos */}
      <VendedorCharts top5={stats.top5} />

      {/* Pedidos recentes */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="p-4 border-b border-gray-100">
          <h2 className="font-bold text-lg text-gray-800">📋 Pedidos Recentes</h2>
        </div>
        <div className="p-4 space-y-3">
          {stats.pedidosRecentes.length === 0 ? (
            <p className="text-center text-gray-400 py-8">Nenhum pedido ainda</p>
          ) : (
            stats.pedidosRecentes.map((order: any) => (
              <div key={order.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <div>
                  <p className="font-bold text-sm text-gray-800">
                    {order.user?.name || order.user?.email}
                  </p>
                  <p className="text-xs text-gray-500">
                    {order.items.length} item(s) • {new Date(order.createdAt).toLocaleDateString("pt-BR")}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-rosa-600">{formatCurrency(Number(order.total))}</p>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-green-100 text-green-700">
                    {order.status}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}