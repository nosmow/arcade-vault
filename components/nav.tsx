"use client";

import { Suspense, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "@/components/session-provider";

type NavLink = {
  href: string;
  label: string;
  isActive: (path: string) => boolean;
};

const LINKS: NavLink[] = [
  {
    href: "/",
    label: "Inicio",
    isActive: (path) => path === "/",
  },
  {
    href: "/games",
    label: "Biblioteca",
    isActive: (path) => path === "/games" || path.startsWith("/games/"),
  },
  {
    href: "/hall-of-fame",
    label: "Salón de la Fama",
    isActive: (path) => path === "/hall-of-fame",
  },
  {
    href: "/about",
    label: "Acerca de",
    isActive: (path) => path === "/about",
  },
];

export function Nav() {
  const { user, signOut } = useSession();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const panelRef = useRef<HTMLElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);

  // Cerrar sin navegar: el foco vuelve al botón que abrió el panel.
  const dismiss = () => {
    setOpen(false);
    hamburgerRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    panelRef.current?.querySelector("a")?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    // Atrás y adelante del navegador también son navegación.
    const onPopState = () => setOpen(false);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("popstate", onPopState);
    };
  }, [open]);

  const panelLinks: NavLink[] = [
    ...LINKS,
    {
      href: "/login",
      label: user ? "Cuenta" : "Iniciar Sesión",
      isActive: (path) => path === "/login",
    },
  ];

  return (
    <>
      <nav className="av-nav" aria-label="Principal">
        <Link href="/" className="logo">
          <div className="logo-mark" />
          <div className="logo-text neon-cyan">
            ARCADE <span className="neon-magenta">VAULT</span>
          </div>
        </Link>
        <div className="links">
          <NavLinks links={LINKS} />
        </div>
        <div className="spacer" />
        <div className="coin-counter">
          <span className="coin" />
          <span>CRÉDITOS · 03</span>
        </div>
        {user ? (
          <button
            type="button"
            className="btn ghost auth-btn"
            onClick={signOut}
            aria-label={`${user.name}: cerrar sesión`}
          >
            {user.name} ▾
          </button>
        ) : (
          <Link href="/login" className="btn auth-btn">
            Iniciar Sesión
          </Link>
        )}
        <button
          ref={hamburgerRef}
          type="button"
          className="btn ghost hamburger"
          onClick={() => setOpen(true)}
          aria-label="Menú"
          aria-expanded={open}
          aria-controls={panelId}
        >
          ≡
        </button>
      </nav>

      {/* Fuera de <nav>: su backdrop-filter atraparía los position: fixed */}
      <div
        className={open ? "av-mobile-backdrop open" : "av-mobile-backdrop"}
        onClick={dismiss}
      />
      <aside
        ref={panelRef}
        id={panelId}
        className={open ? "av-mobile-panel open" : "av-mobile-panel"}
        aria-label="Menú"
        inert={!open}
      >
        <div className="pixel neon-cyan" style={{ fontSize: 11, marginBottom: 16 }}>
          MENÚ
        </div>
        <NavLinks links={panelLinks} onNavigate={() => setOpen(false)} />
        <div style={{ flex: 1 }} />
        <div
          className="pixel"
          style={{ fontSize: 9, color: "var(--ink-faint)", letterSpacing: "0.16em" }}
        >
          CRÉDITOS · 03
        </div>
      </aside>
    </>
  );
}

type NavLinksProps = { links: NavLink[]; onNavigate?: () => void };

// usePathname puede suspender en rutas con params desconocidos en el build:
// mientras tanto se ven los mismos enlaces, sin ninguno activo.
function NavLinks(props: NavLinksProps) {
  return (
    <Suspense fallback={<LinkList {...props} pathname={null} />}>
      <ActiveLinkList {...props} />
    </Suspense>
  );
}

function ActiveLinkList(props: NavLinksProps) {
  return <LinkList {...props} pathname={usePathname()} />;
}

function LinkList({
  links,
  onNavigate,
  pathname,
}: NavLinksProps & { pathname: string | null }) {
  return links.map(({ href, label, isActive }) => {
    const active = pathname !== null && isActive(pathname);
    return (
      <Link
        key={href}
        href={href}
        className={active ? "active" : undefined}
        aria-current={active ? "true" : undefined}
        onClick={onNavigate}
      >
        {label}
      </Link>
    );
  });
}
