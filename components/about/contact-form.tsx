"use client";

import {
  useActionState,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type SubmitEvent,
} from "react";
import { sendContactMessage } from "@/app/about/actions";
import { CONTACT_LIMITS, EMPTY_FIELDS_NOTICE } from "@/lib/contact";

const SHAKE_MS = 400;

export function ContactForm() {
  const [attempt, setAttempt] = useState(0);
  const restart = () => setAttempt((n) => n + 1);

  // Next.js oculta la ruta en vez de desmontarla: al salir, otra key descarta lo
  // escrito, los avisos y la respuesta de un envío pendiente.
  useLayoutEffect(() => restart, []);

  return <Form key={attempt} onRestart={restart} />;
}

function Form({ onRestart }: { onRestart: () => void }) {
  const [state, action, pending] = useActionState(sendContactMessage, {
    status: "idle",
  });
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [incomplete, setIncomplete] = useState(false);
  const [shaking, setShaking] = useState(false);
  const nameId = useId();
  const emailId = useId();
  const msgId = useId();
  const websiteId = useId();

  useEffect(() => {
    if (!shaking) return;
    const timer = setTimeout(() => setShaking(false), SHAKE_MS);
    return () => clearTimeout(timer);
  }, [shaking]);

  // Solo frena el envío si falta algo; el resto lo valida el servidor.
  const checkFields = (e: SubmitEvent<HTMLFormElement>) => {
    const missing = !name.trim() || !email.trim() || !msg.trim();
    setIncomplete(missing);
    if (missing) {
      e.preventDefault();
      setShaking(true);
    }
  };

  if (state.status === "sent") {
    return (
      <div className="contact-form">
        <Terminal name={state.name} onRestart={onRestart} />
      </div>
    );
  }

  let notice: string | null = null;
  if (incomplete) notice = EMPTY_FIELDS_NOTICE;
  else if (!pending && state.status === "error") notice = state.message;

  return (
    // noValidate: los avisos son los del formulario, no los del navegador.
    <form
      className={shaking ? "contact-form shake" : "contact-form"}
      action={action}
      onSubmit={checkFields}
      noValidate
    >
      <div className="field">
        <label htmlFor={nameId}>Nombre</label>
        <input
          id={nameId}
          name="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="px_kai"
          maxLength={CONTACT_LIMITS.name}
          autoComplete="name"
        />
      </div>
      <div className="field">
        <label htmlFor={emailId}>Correo electrónico</label>
        <input
          id={emailId}
          name="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="jugador@vault.gg"
          maxLength={CONTACT_LIMITS.email}
          autoComplete="email"
        />
      </div>
      <div className="field">
        <label htmlFor={msgId}>Mensaje</label>
        <textarea
          id={msgId}
          name="msg"
          rows={5}
          value={msg}
          onChange={(e) => setMsg(e.target.value)}
          placeholder="Cuéntanos qué tienes en mente…"
          maxLength={CONTACT_LIMITS.msg}
        />
      </div>
      {/* Campo trampa para bots: fuera de la vista, del Tab y de los lectores */}
      <div className="contact-trap" aria-hidden="true">
        <label htmlFor={websiteId}>Sitio web</label>
        <input id={websiteId} name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {notice && (
        <p className="contact-notice pixel" role="alert">
          {notice}
        </p>
      )}
      <button
        type="submit"
        className="btn xl press"
        style={{ width: "100%" }}
        disabled={pending}
      >
        {pending ? "ENVIANDO…" : "▶ ENVIAR MENSAJE"}
      </button>
    </form>
  );
}

function Terminal({ name, onRestart }: { name: string; onRestart: () => void }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.focus();
  }, []);

  return (
    <div ref={ref} className="terminal-success" tabIndex={-1}>
      <div className="term-bar" aria-hidden="true">
        <span className="dot r" />
        <span className="dot y" />
        <span className="dot g" />
        <span className="term-title">VAULT-OS // TERMINAL</span>
      </div>
      <div className="term-body">
        <div className="line">
          <span className="prompt">vault@arcade:~$</span> ./send_message --to=team
        </div>
        <div className="line dim">[OK] Conectando con servidor…</div>
        <div className="line dim">[OK] Validando contenido…</div>
        <div className="line dim">[OK] Transmitiendo paquete…</div>
        <div className="line success">
          {`> MENSAJE RECIBIDO. TE RESPONDEREMOS PRONTO. GRACIAS, ${name.toUpperCase()}.`}
          <span className="caret" aria-hidden="true">
            _
          </span>
        </div>
        <div style={{ marginTop: 18 }}>
          <button type="button" className="btn ghost" onClick={onRestart}>
            ENVIAR OTRO MENSAJE
          </button>
        </div>
      </div>
    </div>
  );
}
