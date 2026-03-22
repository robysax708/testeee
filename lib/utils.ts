import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

export function gerarLinkWhatsApp(
  itens: Array<{ name: string; quantity: number; price: number }>,
  total: number,
  observacoes?: string
): string {
  const numero = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "5511999999999";

  const listaItens = itens
    .map((item) => `• ${item.quantity}x ${item.name} - ${formatCurrency(item.price * item.quantity)}`)
    .join("\n");

  const mensagem = `🍬 *Novo Pedido - DocesFestival ETEC* 🍬\n\n*Itens:*\n${listaItens}\n\n*Total: ${formatCurrency(total)}*${observacoes ? `\n\n*Observações:* ${observacoes}` : ""}\n\nAguardo confirmação! 😊`;

  return `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;
}

export function calcularPontos(total: number): number {
  return Math.floor(total);
}

export function calcularCountdown(dataEvento: Date): {
  dias: number;
  horas: number;
  minutos: number;
  segundos: number;
} {
  const agora = new Date().getTime();
  const evento = dataEvento.getTime();
  const diferenca = evento - agora;

  if (diferenca <= 0) return { dias: 0, horas: 0, minutos: 0, segundos: 0 };

  return {
    dias: Math.floor(diferenca / (1000 * 60 * 60 * 24)),
    horas: Math.floor((diferenca % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
    minutos: Math.floor((diferenca % (1000 * 60 * 60)) / (1000 * 60)),
    segundos: Math.floor((diferenca % (1000 * 60)) / 1000),
  };
}

export const STATUS_LABELS: Record<string, string> = {
  PENDENTE: "Pendente",
  PAGO: "Pago ✅",
  PREPARANDO: "Preparando 👨‍🍳",
  ENVIADO: "Enviado 🚚",
  ENTREGUE: "Entregue 🎉",
  CANCELADO: "Cancelado ❌",
};

export const CATEGORY_LABELS: Record<string, string> = {
  CONE: "🍦 Cone",
  CONE_TRUFADO: "🍫 Cone Trufado",
  BROWNIE: "🍫 Brownie",
  PAO_DE_MEL: "🍯 Pão de Mel",
  ESPECIAL: "🎉 Especial",
  TODOS: "✨ Todos",
};

export const STATUS_COLORS: Record<string, string> = {
  PENDENTE: "bg-yellow-100 text-yellow-800",
  PAGO: "bg-green-100 text-green-800",
  PREPARANDO: "bg-blue-100 text-blue-800",
  ENVIADO: "bg-purple-100 text-purple-800",
  ENTREGUE: "bg-emerald-100 text-emerald-800",
  CANCELADO: "bg-red-100 text-red-800",
};