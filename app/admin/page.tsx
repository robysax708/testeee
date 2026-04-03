import { DashboardCharts } from "@/components/admin/DashboardCharts";
import prisma from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";

export const dynamic = 'force-dynamic'

async function getStats() {
  const [totalPedidos, vendas, produtosAtivos, clientes, top5, recentOrders] =
    await Promise.all([
      prisma.order.count(),
      prisma.order.aggregate({
        _sum: { total: true },
        where: { status: { in: ["PAGO", "PREPARANDO", "ENVIADO", "ENTREGUE"] } },
      }),
      prisma.product.count({ where: { active: true } }),
      prisma.user.count({ where: { role: "CLIENTE" } }),
      prisma.product.findMany({
        select: { name: true, sold: true, price: true },
        orderBy: { sold: "desc" },
        take: 5,
      }),
      prisma.order.findMany({
        include: { user: { select: { name: true, email: true } }, items: true },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
    ]);

  return {
    totalPedidos,
    totalVendas: Number(vendas._sum.total || 0),
    produtosAtivos,
    clientes,
    top5: top5.map((p) => ({
      name: p.name,
      sold: p.sold,
      revenue: p.sold * Number(p.price),
    })),
    recentOrders: JSON.parse(JSON.stringify(recentOrders)),
  };
}

export default async function AdminDashboard() {
  const stats = await getStats();

  const statCards = [
    { label: "Total Vendido", value: formatCurrency(stats.totalVendas), emoji: "💰", color: "bg-green-50 border-green-200", textColor: "text-green-700" },
    { label: "Total Pedidos", value: stats.totalPedidos.toString(), emoji: "📦", color: "bg-rosa-50 border-rosa-200", textColor: "text-rosa-700" },
    { label: "Produtos Ativos", value: stats.produtosAtivos.toString(), emoji: "🍬", color: "bg-yellow-50 border-yellow-200", textColor: "text-yellow-700" },
    { label: "Clientes", value: stats.clientes.toString(), emoji: "👥", color: "bg-roxo-50 border-roxo-200", textColor: "text-roxo-700" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl text-gray-800">📊 Dashboard</h1>
        <p className="text-gray-500">Visão geral do DocesFestival ETEC</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <div key={card.label} className={`${card.color} border-2 rounded-2xl p-4`}>
            <div className="text-3xl mb-2">{card.emoji}</div>
            <p className={`font-display text-2xl ${card.textColor}`}>{card.value}</p>
            <p className="text-gray-500 text-sm font-medium">{card.label}</p>
          </div>
        ))}
      </div>

      <DashboardCharts top5={stats.top5} />

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="p-4 border-b border-gray-100">
          <h2 className="font-bold text-lg text-gray-800">📋 Pedidos Recentes</h2>
        </div>
        <div className="p-4">
          {stats.recentOrders.length === 0 ? (
            <p className="text-center text-gray-400 py-8">Nenhum pedido ainda</p>
          ) : (
            <div className="space-y-3">
              {stats.recentOrders.map((order: any) => (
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
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      order.status === "PAGO" ? "bg-green-100 text-green-700" :
                      order.status === "PENDENTE" ? "bg-yellow-100 text-yellow-700" :
                      "bg-blue-100 text-blue-700"
                    }`}>
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}