import { GerenciarContatos } from "@/components/admin/GerenciarContatos";
import prisma from "@/lib/prisma";

export const dynamic = 'force-dynamic'

async function getContatos() {
  return await prisma.contato.findMany({
    orderBy: { createdAt: "desc" },
  });
}

export default async function AdminContatoPage() {
  const contatos = await getContatos();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-gray-800">💌 Mensagens de Contato</h1>
        <p className="text-gray-500">{contatos.length} mensagens recebidas</p>
      </div>
      <GerenciarContatos contatosIniciais={JSON.parse(JSON.stringify(contatos))} />
    </div>
  );
}