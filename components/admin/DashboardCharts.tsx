"use client";

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from "recharts";
import { formatCurrency } from "@/lib/utils";

interface Props {
  top5: Array<{ name: string; sold: number; revenue: number }>;
}

const CORES = ["#ff1f6d", "#9333ea", "#ffca28", "#3b82f6", "#22c55e"];

export function DashboardCharts({ top5 }: Props) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h3 className="font-bold text-gray-800 mb-4">🏆 Top 5 Mais Vendidos</h3>
        {top5.length > 0 ? (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={top5} margin={{ top: 5, right: 20, left: 0, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-35} textAnchor="end" interval={0} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(value: number, name: string) => [
                name === "sold" ? `${value} un.` : formatCurrency(value),
                name === "sold" ? "Vendidos" : "Receita",
              ]} />
              <Bar dataKey="sold" radius={[6, 6, 0, 0]}>
                {top5.map((_, index) => <Cell key={index} fill={CORES[index % CORES.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-64 flex items-center justify-center text-gray-400">Nenhum produto vendido ainda</div>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h3 className="font-bold text-gray-800 mb-4">💰 Receita por Produto</h3>
        {top5.length > 0 ? (
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={top5} dataKey="revenue" nameKey="name" cx="50%" cy="50%" outerRadius={90} innerRadius={50} paddingAngle={3}>
                {top5.map((_, index) => <Cell key={index} fill={CORES[index % CORES.length]} />)}
              </Pie>
              <Tooltip formatter={(value: number) => [formatCurrency(value), "Receita"]} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-64 flex items-center justify-center text-gray-400">Nenhuma venda ainda</div>
        )}
      </div>
    </div>
  );
}