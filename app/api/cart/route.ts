import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

async function getCarrinhoCompleto(userId: string) {
  return await prisma.cartItem.findMany({
    where: { userId },
    include: { product: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userEmail = searchParams.get("userEmail");

    if (!userEmail) return NextResponse.json({ items: [] });

    const dbUser = await prisma.user.findUnique({ where: { email: userEmail } });
    if (!dbUser) return NextResponse.json({ items: [] });

    const items = await getCarrinhoCompleto(dbUser.id);
    return NextResponse.json({ items });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { productId, quantity = 1, userId, userEmail, userName } = await request.json();

    if (!userEmail) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }

    const product = await prisma.product.findUnique({
      where: { id: productId, active: true },
    });

    if (!product) return NextResponse.json({ error: "Produto não encontrado" }, { status: 404 });
    if (product.stock < quantity) return NextResponse.json({ error: "Estoque insuficiente" }, { status: 400 });

    let dbUser = await prisma.user.findUnique({ where: { email: userEmail } });
    if (!dbUser) {
      dbUser = await prisma.user.create({
        data: { id: userId, email: userEmail, name: userName },
      });
    }

    const existingItem = await prisma.cartItem.findUnique({
      where: { userId_productId: { userId: dbUser.id, productId } },
    });

    if (existingItem) {
      await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + quantity },
      });
    } else {
      await prisma.cartItem.create({
        data: { userId: dbUser.id, productId, quantity },
      });
    }

    const items = await getCarrinhoCompleto(dbUser.id);
    return NextResponse.json({ items }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// PATCH: Atualiza quantidade
export async function PATCH(request: NextRequest) {
  try {
    const { itemId, quantity, userEmail } = await request.json();

    if (!userEmail) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }

    const dbUser = await prisma.user.findUnique({ where: { email: userEmail } });
    if (!dbUser) return NextResponse.json({ error: "Usuário não encontrado" }, { status: 404 });

    await prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity },
    });

    const items = await getCarrinhoCompleto(dbUser.id);
    return NextResponse.json({ items });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE: Remove item
export async function DELETE(request: NextRequest) {
  try {
    const { itemId, userEmail } = await request.json();

    if (!userEmail) {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }

    const dbUser = await prisma.user.findUnique({ where: { email: userEmail } });
    if (!dbUser) return NextResponse.json({ error: "Usuário não encontrado" }, { status: 404 });

    await prisma.cartItem.deleteMany({ where: { id: itemId } });

    const items = await getCarrinhoCompleto(dbUser.id);
    return NextResponse.json({ items });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}