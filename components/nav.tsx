"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  {
    href: "/",
    label: "Biblioteca",
    isActive: (path: string) => path === "/" || path.startsWith("/games/"),
  },
  {
    href: "/hall-of-fame",
    label: "Salón de la Fama",
    isActive: (path: string) => path === "/hall-of-fame",
  },
];

export function Nav() {
  return (
    <nav className="av-nav" aria-label="Principal">
      <Link href="/" className="logo">
        <div className="logo-mark" />
        <div className="logo-text neon-cyan">
          ARCADE <span className="neon-magenta">VAULT</span>
        </div>
      </Link>
      <div className="links">
        {/* usePathname puede suspender en rutas con params desconocidos en el build */}
        <Suspense fallback={<NavLinks pathname={null} />}>
          <ActiveNavLinks />
        </Suspense>
      </div>
      <div className="spacer" />
      <div className="coin-counter">
        <span className="coin" />
        <span>CRÉDITOS · 03</span>
      </div>
      <Link href="/login" className="btn auth-btn">
        Iniciar Sesión
      </Link>
    </nav>
  );
}

function ActiveNavLinks() {
  return <NavLinks pathname={usePathname()} />;
}

function NavLinks({ pathname }: { pathname: string | null }) {
  return LINKS.map(({ href, label, isActive }) => {
    const active = pathname !== null && isActive(pathname);
    return (
      <Link
        key={href}
        href={href}
        className={active ? "active" : undefined}
        aria-current={active ? "true" : undefined}
      >
        {label}
      </Link>
    );
  });
}
