import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import prisma from "@/lib/prisma";
import { OrderStatus } from "@prisma/client";

export async function GET() {
  try {
    const orders = await prisma.order.findMany({
      include: {
        user: { select: { name: true, email: true, phone: true } },
        items: { include: { product: { select: { name: true } } } },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ orders });
  } catch (error) {
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { orderId, status } = await request.json();
    const order = await prisma.order.update({
      where: { id: orderId },
      data: { status },
    });
    return NextResponse.json({ order });
  } catch (error) {
    return NextResponse.json({ error: "Erro ao atualizar pedido" }, { status: 500 });
  }
}