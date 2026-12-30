"use server";

import { Resend } from "resend";
import { CONTACT_LIMITS, EMPTY_FIELDS_NOTICE, type ContactState } from "@/lib/contact";

const EMAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]+$/;

export async function sendContactMessage(
  _prev: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const name = readField(formData, "name");
  const email = readField(formData, "email");
  const msg = readField(formData, "msg");

  // Campo trampa: solo lo rellenan los bots, y no se les dan pistas.
  if (readField(formData, "website")) return { status: "sent", name };

  if (!name || !email || !msg) return failure(EMPTY_FIELDS_NOTICE);
  if (
    name.length > CONTACT_LIMITS.name ||
    email.length > CONTACT_LIMITS.email ||
    msg.length > CONTACT_LIMITS.msg
  ) {
    return failure("EL MENSAJE ES DEMASIADO LARGO.");
  }
  if (!EMAIL.test(email)) return failure("REVISA EL CORREO ELECTRÓNICO.");

  const sent = await sendEmail(name, email, msg);
  return sent
    ? { status: "sent", name }
    : failure("NO SE PUDO ENVIAR. INTÉNTALO DE NUEVO.");
}

// Los registros no incluyen el mensaje de error de Resend: podría citar datos
// del visitante.
async function sendEmail(name: string, email: string, msg: string): Promise<boolean> {
  const { RESEND_API_KEY, CONTACT_FROM_EMAIL, CONTACT_TO_EMAIL } = process.env;
  if (!RESEND_API_KEY || !CONTACT_FROM_EMAIL || !CONTACT_TO_EMAIL) {
    console.error(
      "[contacto] Falta RESEND_API_KEY, CONTACT_FROM_EMAIL o CONTACT_TO_EMAIL.",
    );
    return false;
  }

  try {
    const { error } = await new Resend(RESEND_API_KEY).emails.send({
      from: CONTACT_FROM_EMAIL,
      to: CONTACT_TO_EMAIL,
      replyTo: email,
      subject: `[Arcade Vault] Mensaje de ${name.replace(/[\s\p{Cc}]+/gu, " ")}`,
      text: `Nombre: ${name}\nCorreo: ${email}\n\n${msg}`,
    });
    if (!error) return true;
    console.error(`[contacto] Resend: ${error.name} (${error.statusCode ?? "sin respuesta"})`);
  } catch (error) {
    console.error(
      `[contacto] Fallo al enviar: ${error instanceof Error ? error.name : "desconocido"}`,
    );
  }
  return false;
}

// El navegador envía los saltos de línea como \r\n, que contarían doble para el
// límite respecto a maxLength.
function readField(formData: FormData, field: string): string {
  const value = formData.get(field);
  return typeof value === "string" ? value.replace(/\r\n/g, "\n").trim() : "";
}

function failure(message: string): ContactState {
  return { status: "error", message };
}
