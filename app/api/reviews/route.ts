import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const reviews = await prisma.review.findMany({
      where: { status: "APROVADO" },
      include: { user: { select: { name: true, email: true } } },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ reviews });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { rating, comment, imageUrl, userId, userEmail, userName } = await request.json();

    if (!userId || !userEmail) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    if (!rating || !comment) return NextResponse.json({ error: "Preencha todos os campos" }, { status: 400 });
    if (rating < 1 || rating > 5) return NextResponse.json({ error: "Avaliação entre 1 e 5" }, { status: 400 });

    let dbUser = await prisma.user.findUnique({ where: { email: userEmail } });
    if (!dbUser) {
      dbUser = await prisma.user.create({ data: { id: userId, email: userEmail, name: userName } });
    }

    const review = await prisma.review.create({
      data: {
        userId: dbUser.id,
        rating,
        comment,
        imageUrl: imageUrl || null,
        status: "PENDENTE",
      },
      include: { user: { select: { name: true, email: true } } },
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}