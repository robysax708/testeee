"use client";

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from "recharts";
import { formatCurrency } from "@/lib/utils";

interface Props {
  top5: Array<{ name: string; sold: number; revenue: number }>;
}

const CORES = ["#681D2C", "#4B3237", "#BEAAAC", "#B2C9DA", "#7B5F5F"];

export function VendedorCharts({ top5 }: Props) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h3 className="font-bold text-gray-800 mb-4">🏆 Top 5 Mais Vendidos</h3>
        {top5.length > 0 ? (
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={top5} margin={{ top: 5, right: 20, left: 0, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-35} textAnchor="end" interval={0} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(value: number) => [`${value} un.`, "Vendidos"]} />
              <Bar dataKey="sold" radius={[6, 6, 0, 0]}>
                {top5.map((_, index) => <Cell key={index} fill={CORES[index % CORES.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-48 flex items-center justify-center text-gray-400">
            Nenhum produto vendido ainda
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h3 className="font-bold text-gray-800 mb-4">💰 Receita por Produto</h3>
        {top5.length > 0 ? (
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={top5} margin={{ top: 5, right: 20, left: 0, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-35} textAnchor="end" interval={0} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip formatter={(value: number) => [formatCurrency(value), "Receita"]} />
              <Bar dataKey="revenue" radius={[6, 6, 0, 0]}>
                {top5.map((_, index) => <Cell key={index} fill={CORES[index % CORES.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-48 flex items-center justify-center text-gray-400">
            Nenhuma venda ainda
          </div>
        )}
      </div>
    </div>
  );
}