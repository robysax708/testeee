import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const { orderId } = await request.json();
    if (!orderId) return NextResponse.json({ error: "ID não informado" }, { status: 400 });

    const pedido = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!pedido) return NextResponse.json({ error: "Pedido não encontrado" }, { status: 404 });
    if (pedido.status !== "PENDENTE") return NextResponse.json({ error: "Só é possível cancelar pedidos pendentes" }, { status: 400 });

    // Cancela o pedido e devolve o estoque em uma transação
    await prisma.$transaction(async (tx) => {
      // Cancela o pedido
      await tx.order.update({
        where: { id: orderId },
        data: { status: "CANCELADO" },
      });

      // Devolve o estoque de cada produto
      for (const item of pedido.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: { increment: item.quantity },
            sold: { decrement: item.quantity },
          },
        });
      }

      // Remove os pontos que foram dados ao usuário
      await tx.user.update({
        where: { id: pedido.userId },
        data: { points: { decrement: Math.floor(Number(pedido.total)) } },
      });
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}