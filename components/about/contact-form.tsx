"use client";

import { useEffect, useId, useState, type SubmitEvent } from "react";

const SHAKE_MS = 400;

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [shaking, setShaking] = useState(false);
  const nameId = useId();
  const emailId = useId();
  const msgId = useId();

  useEffect(() => {
    if (!shaking) return;
    const timer = setTimeout(() => setShaking(false), SHAKE_MS);
    return () => clearTimeout(timer);
  }, [shaking]);

  const submit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !msg.trim()) {
      setNotice("COMPLETA TODOS LOS CAMPOS.");
      setShaking(true);
      return;
    }
    setNotice(null);
  };

  return (
    // noValidate: los avisos son los del formulario, no los del navegador.
    <form
      className={shaking ? "contact-form shake" : "contact-form"}
      onSubmit={submit}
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
          maxLength={80}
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
          maxLength={254}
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
          maxLength={2000}
        />
      </div>
      {notice && (
        <p className="contact-notice pixel" role="alert">
          {notice}
        </p>
      )}
      <button type="submit" className="btn xl press" style={{ width: "100%" }}>
        ▶ ENVIAR MENSAJE
      </button>
    </form>
  );
}
