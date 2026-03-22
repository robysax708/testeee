import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function PATCH(request: NextRequest) {
  try {
    const { reviewId, status } = await request.json();

    if (!reviewId || !status) {
      return NextResponse.json({ error: "Dados inválidos" }, { status: 400 });
    }

    const review = await prisma.review.update({
      where: { id: reviewId },
      data: { status },
      include: { user: { select: { name: true, email: true } } },
    });

    return NextResponse.json({ review });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}