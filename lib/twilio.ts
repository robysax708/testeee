// lib/twilio.ts
// Cliente Twilio para envio de mensagens WhatsApp

import twilio from "twilio";

const accountSid = process.env.TWILIO_ACCOUNT_SID!;
const authToken = process.env.TWILIO_AUTH_TOKEN!;

export const twilioClient = twilio(accountSid, authToken);

// Envia mensagem WhatsApp via Twilio
export async function enviarWhatsApp(mensagem: string): Promise<boolean> {
  try {
    await twilioClient.messages.create({
      from: process.env.TWILIO_WHATSAPP_FROM!,
      to: process.env.TWILIO_WHATSAPP_TO!,
      body: mensagem,
    });
    return true;
  } catch (error) {
    console.error("Erro ao enviar WhatsApp:", error);
    return false;
  }
}