import { GerenciarAvaliacoes } from "@/components/admin/GerenciarAvaliacoes";
import prisma from "@/lib/prisma";

export const dynamic = 'force-dynamic'

async function getAvaliacoes() {
  return await prisma.review.findMany({
    include: { user: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
  });
}

export default async function AdminAvaliacoesPage() {
  const avaliacoes = await getAvaliacoes();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-gray-800">⭐ Gerenciar Avaliações</h1>
        <p className="text-gray-500">{avaliacoes.length} avaliações no total</p>
      </div>
      <GerenciarAvaliacoes avaliacoesIniciais={JSON.parse(JSON.stringify(avaliacoes))} />
    </div>
  );
}