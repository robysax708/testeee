import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const { nome, email, telefone, tipo, mensagem } = await request.json();

    if (!nome || !email || !tipo || !mensagem) {
      return NextResponse.json({ error: "Preencha todos os campos obrigatórios" }, { status: 400 });
    }

    const contato = await prisma.contato.create({
      data: { nome, email, telefone, tipo, mensagem, status: "NOVO" },
    });

    return NextResponse.json({ contato }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}