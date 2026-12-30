"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

type User = { name: string }; // mayúsculas, máximo 10 caracteres

type Session = {
  user: User | null; // null = invitado
  signIn: (name: string) => void; // vacío → "PLAYER1"
  signOut: () => void;
};

const SessionContext = createContext<Session | null>(null);

// Sesión falsa: vive solo en memoria y se pierde al recargar.
export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const signIn = (name: string) =>
    setUser({ name: (name.trim() || "PLAYER1").toUpperCase().slice(0, 10) });
  const signOut = () => setUser(null);

  return (
    <SessionContext value={{ user, signIn, signOut }}>
      {children}
    </SessionContext>
  );
}

export function useSession(): Session {
  const session = useContext(SessionContext);
  if (!session) {
    throw new Error("useSession debe usarse dentro de <SessionProvider>");
  }
  return session;
}
