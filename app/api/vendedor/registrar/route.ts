import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// 1 ponto para cada R$1,00 vendido
const PONTOS_POR_REAL = 1;

export async function POST(request: NextRequest) {
  try {
    const { itens, userEmail } = await request.json();

    if (!userEmail) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }

    if (!itens || itens.length === 0) {
      return NextResponse.json({ error: "Nenhum item informado" }, { status: 400 });
    }

    // Busca usuário pelo email
    const dbUser = await prisma.user.findUnique({ where: { email: userEmail } });
    if (!dbUser) {
      return NextResponse.json({ error: "Usuário não encontrado" }, { status: 404 });
    }

    let totalVenda = 0;
    let pontosGanhos = 0;

    // Atualiza estoque e total vendido de cada produto
    for (const item of itens) {
      const produto = await prisma.product.findUnique({ where: { id: item.productId } });
      if (!produto) continue;

      const subtotal = Number(produto.price) * item.quantity;
      totalVenda += subtotal;

      await prisma.product.update({
        where: { id: item.productId },
        data: {
          sold: { increment: item.quantity },
          stock: { decrement: item.quantity },
        },
      });
    }

    // Calcula e adiciona pontos ao vendedor
    pontosGanhos = Math.floor(totalVenda * PONTOS_POR_REAL);
    await prisma.user.update({
      where: { id: dbUser.id },
      data: { points: { increment: pontosGanhos } },
    });

    // Busca pontos atualizados
    const userAtualizado = await prisma.user.findUnique({
      where: { id: dbUser.id },
      select: { points: true },
    });

    return NextResponse.json({
      success: true,
      totalVenda,
      pontosGanhos,
      totalPontos: userAtualizado?.points || 0,
    }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}