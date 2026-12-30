"use client";

import { useEffect, useRef, type MouseEvent } from "react";
import Link from "next/link";
import type { Game } from "@/lib/games";

const BUTTON_COLOR: Record<Game["color"], string> = {
  cyan: "",
  green: "",
  magenta: "magenta",
  yellow: "yellow",
};

export function GameCard({ game }: { game: Game }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const href = `/games/${game.id}`;

  // Al navegar, la ruta se oculta sin disparar mouseleave: sin esto, la tarjeta
  // seguiría inclinada al volver.
  useEffect(() => {
    const card = cardRef.current;
    return () => {
      if (card) card.style.transform = "";
    };
  }, []);

  const tilt = (e: MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `translateY(-6px) rotateX(${-py * 6}deg) rotateY(${px * 8}deg)`;
  };

  return (
    <div
      ref={cardRef}
      className="card"
      onMouseMove={tilt}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "";
      }}
    >
      <div className="cover">
        <div className={`cover-bg ${game.cover}`} />
        <div className="label">{game.cat}</div>
      </div>
      <div className="meta">
        {/* El ::after cubre toda la tarjeta: así es un enlace sin anidar el de JUGAR */}
        <Link href={href} className="title after:absolute after:inset-0 after:z-3">
          {game.title}
        </Link>
        <div className="desc">{game.short}</div>
        <div className="row">
          <div className="score-badge">
            <span>MEJOR PUNTUACIÓN</span>
            <b>{game.best.toLocaleString("es-ES")}</b>
          </div>
          <Link
            href={href}
            className={`btn z-4 ${BUTTON_COLOR[game.color]}`}
            aria-label={`JUGAR a ${game.title}`}
          >
            JUGAR
          </Link>
        </div>
      </div>
    </div>
  );
}
