import { PontosVendedor } from "@/components/vendedor/PontosVendedor";

export default function PontosPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-gray-800">⭐ Meus Pontos</h1>
        <p className="text-gray-500">Acompanhe seus pontos de vendas</p>
      </div>
      <PontosVendedor />
    </div>
  );
}