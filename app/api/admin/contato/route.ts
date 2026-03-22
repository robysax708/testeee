import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function PATCH(request: NextRequest) {
  try {
    const { contatoId, status } = await request.json();

    if (!contatoId || !status) {
      return NextResponse.json({ error: "Dados inválidos" }, { status: 400 });
    }

    const contato = await prisma.contato.update({
      where: { id: contatoId },
      data: { status },
    });

    return NextResponse.json({ contato });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}