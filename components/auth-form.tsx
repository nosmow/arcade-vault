"use client";

import { Suspense, useId, useLayoutEffect, useState, type SubmitEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "@/components/session-provider";

type Tab = "in" | "up";

export function AuthForm() {
  return (
    <div className="av-auth-wrap fade-in">
      <Suspense fallback={<AuthCard urlTab="in" />}>
        <AuthCardFromUrl />
      </Suspense>
    </div>
  );
}

function AuthCardFromUrl() {
  const urlTab = useSearchParams().get("tab") === "signup" ? "up" : "in";
  // Con key, cambiar de URL descarta la pestaña elegida a mano.
  return <AuthCard key={urlTab} urlTab={urlTab} />;
}

function AuthCard({ urlTab }: { urlTab: Tab }) {
  const router = useRouter();
  const { signIn, signOut } = useSession();
  const [pickedTab, setPickedTab] = useState<Tab | null>(null); // null = la de la URL
  const tab = pickedTab ?? urlTab;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const nameId = useId();
  const emailId = useId();
  const passwordId = useId();

  // Next.js oculta la ruta en vez de desmontarla: sin esto, la contraseña
  // seguiría escrita al volver.
  useLayoutEffect(() => {
    return () => {
      setPickedTab(null);
      setName("");
      setEmail("");
      setPassword("");
    };
  }, []);

  const submit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    signIn(name);
    router.push("/games");
  };

  const playAsGuest = () => {
    signOut();
    router.push("/games");
  };

  return (
    <div className="auth-card">
      <div className="auth-header">
        <div className="mark" />
        <h2 className="neon-cyan">ARCADE VAULT</h2>
        <div
          className="mono"
          style={{
            fontSize: 11,
            color: "var(--ink-faint)",
            letterSpacing: "0.16em",
            marginTop: 6,
          }}
        >
          ACCESO AL SISTEMA · v2.6
        </div>
      </div>

      <div className="auth-tabs" role="group" aria-label="Tipo de acceso">
        <button
          type="button"
          className={tab === "in" ? "on" : undefined}
          aria-pressed={tab === "in"}
          onClick={() => setPickedTab("in")}
        >
          INICIAR SESIÓN
        </button>
        <button
          type="button"
          className={tab === "up" ? "on" : undefined}
          aria-pressed={tab === "up"}
          onClick={() => setPickedTab("up")}
        >
          CREAR CUENTA
        </button>
      </div>

      <form onSubmit={submit}>
        <div className="field">
          <label htmlFor={nameId}>Usuario</label>
          <input
            id={nameId}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="px_kai"
            autoComplete="username"
          />
        </div>
        {tab === "up" && (
          <div className="field slide-in">
            <label htmlFor={emailId}>Correo electrónico</label>
            <input
              id={emailId}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="jugador@vault.gg"
              autoComplete="email"
            />
          </div>
        )}
        <div className="field">
          <label htmlFor={passwordId}>Contraseña</label>
          <input
            id={passwordId}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            autoComplete={tab === "in" ? "current-password" : "new-password"}
          />
        </div>

        <button type="submit" className="btn lg" style={{ width: "100%", marginTop: 8 }}>
          {tab === "in" ? "ENTRAR AL VAULT" : "CREAR Y JUGAR"}
        </button>
      </form>

      <button
        type="button"
        className="btn ghost"
        style={{ width: "100%", marginTop: 10 }}
        onClick={playAsGuest}
      >
        JUGAR COMO INVITADO
      </button>

      <div className="auth-divider">O CONTINÚA CON</div>
      {/* Solo visuales: la autenticación real queda fuera de esta spec */}
      <div className="social">
        <button type="button" className="btn ghost">
          ◆ GOOGLE
        </button>
        <button type="button" className="btn ghost">
          ▣ GITHUB
        </button>
      </div>

      <div
        style={{
          marginTop: 18,
          textAlign: "center",
          fontSize: 11,
          color: "var(--ink-faint)",
          letterSpacing: "0.1em",
        }}
      >
        AL ENTRAR ACEPTAS LOS TÉRMINOS DEL SALÓN ARCADE
      </div>
    </div>
  );
}
