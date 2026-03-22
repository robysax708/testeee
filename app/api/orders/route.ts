import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userEmail = searchParams.get("userEmail");
    if (!userEmail) return NextResponse.json({ orders: [] });

    const dbUser = await prisma.user.findUnique({ where: { email: userEmail } });
    if (!dbUser) return NextResponse.json({ orders: [] });

    const orders = await prisma.order.findMany({
      where: { userId: dbUser.id },
      include: { items: { include: { product: true } } },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ orders });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { notes, whatsapp, nome, endereco, userId, userEmail, userName, items: cartItems } = await request.json();

    if (!userEmail) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    if (!cartItems || cartItems.length === 0) return NextResponse.json({ error: "Carrinho vazio" }, { status: 400 });

    let dbUser = await prisma.user.findUnique({ where: { email: userEmail } });
    if (!dbUser) {
      dbUser = await prisma.user.create({ data: { id: userId, email: userEmail, name: userName } });
    }

    const total = cartItems.reduce(
      (sum: number, item: any) => sum + Number(item.product.price) * item.quantity, 0
    );

    const order = await prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          userId: dbUser!.id,
          total,
          notes: `${endereco ? `Endereço: ${endereco}` : ""}${notes ? ` | Obs: ${notes}` : ""}`,
          whatsapp,
          status: "PENDENTE",
          items: {
            create: cartItems.map((item: any) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.product.price,
            })),
          },
        },
        include: { items: { include: { product: true } } },
      });

      for (const item of cartItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity }, sold: { increment: item.quantity } },
        });
      }

      await tx.user.update({
        where: { id: dbUser!.id },
        data: { points: { increment: Math.floor(total) } },
      });

      await tx.cartItem.deleteMany({ where: { userId: dbUser!.id } });

      return newOrder;
    });

    // Notifica admin via WhatsApp Twilio
    try {
      const { enviarWhatsApp } = await import("@/lib/twilio");
      const listaItens = cartItems
        .map((item: any) => `• ${item.quantity}x ${item.product.name}`)
        .join("\n");

      await enviarWhatsApp(
        `🍬 *Novo Pedido - DocesFestival ETEC* 🍬\n\n` +
        `*Cliente:* ${nome || "Não informado"}\n` +
        `*Telefone:* ${whatsapp || "Não informado"}\n` +
        `*Endereço:* ${endereco || "Não informado"}\n\n` +
        `*Itens:*\n${listaItens}\n\n` +
        `*Total: R$ ${total.toFixed(2)}*\n\n` +
        `*Pedido #${order.id.slice(-8).toUpperCase()}*\n` +
        `Acesse o painel admin para confirmar! ⚙️`
      );
    } catch (twilioError) {
      // Não falha o pedido se o Twilio der erro
      console.error("Erro Twilio:", twilioError);
    }

    return NextResponse.json({ order }, { status: 201 });
  } catch (error: any) {
    console.error("Erro ao criar pedido:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}