// Compartido entre la Server Action y el formulario de /about.
export const CONTACT_LIMITS = { name: 80, email: 254, msg: 2000 };

export type ContactState =
  | { status: "idle" }
  | { status: "sent"; name: string } // nombre para la terminal
  | { status: "error"; message: string };

export const EMPTY_FIELDS_NOTICE = "COMPLETA TODOS LOS CAMPOS.";
