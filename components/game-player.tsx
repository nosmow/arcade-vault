"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSession } from "@/components/session-provider";
import type { Game } from "@/lib/games";

const MAX_NAME = 10;
const LIVES = 3;
const TICK_MS = 220;
const POINTS_PER_LEVEL = 2500;

export function GamePlayer({ game }: { game: Game }) {
  const { user } = useSession();
  const [score, setScore] = useState(0);
  const [paused, setPaused] = useState(false);
  const [over, setOver] = useState(false);
  const [saved, setSaved] = useState(false);
  // null = sin editar: se usa el nombre de la sesión.
  const [editedName, setEditedName] = useState<string | null>(null);
  const playerName = editedName ?? user?.name ?? "INVITADO";
  const level = 1 + Math.floor(score / POINTS_PER_LEVEL);

  // Partida simulada: suma entre 10 y 99 puntos por tick.
  useEffect(() => {
    if (paused || over) return;
    const timer = setInterval(
      () => setScore((s) => s + 10 + Math.floor(Math.random() * 90)),
      TICK_MS,
    );
    return () => clearInterval(timer);
  }, [paused, over]);

  const restart = () => {
    setScore(0);
    setPaused(false);
    setOver(false);
    setSaved(false);
  };

  // Next.js oculta la ruta en vez de desmontarla: sin esto, al volver seguiría
  // la partida anterior.
  useLayoutEffect(() => {
    return () => {
      restart();
      setEditedName(null);
    };
  }, []);

  return (
    <div className="av-player fade-in">
      <div className="player-hud">
        <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
          <div className="hud-stat">
            <div className="l">Jugador</div>
            <div className="v" style={{ color: "var(--ink)" }}>
              {playerName}
            </div>
          </div>
          <div className="hud-stat">
            <div className="l">Puntuación</div>
            <div className="v">{score.toLocaleString("es-ES")}</div>
          </div>
          <div className="hud-stat lives">
            <div className="l">Vidas</div>
            <div className="v">{"♥ ".repeat(LIVES).trim()}</div>
          </div>
          <div className="hud-stat level">
            <div className="l">Nivel</div>
            <div className="v">{String(level).padStart(2, "0")}</div>
          </div>
        </div>
        <div className="hud-actions">
          <button
            type="button"
            className="btn yellow"
            onClick={() => setPaused((p) => !p)}
          >
            {paused ? "REANUDAR" : "PAUSA"}
          </button>
          <button type="button" className="btn magenta" onClick={() => setOver(true)}>
            FIN
          </button>
          <Link href={`/games/${game.id}`} className="btn ghost">
            SALIR
          </Link>
        </div>
      </div>

      <div className="crt">
        <div className="crt-screen">
          <div className="game-arena">
            <div className="grid-floor" />
            <div className="enemy e1" />
            <div className="enemy e2" />
            <div className="enemy e3" />
            <div className="player-ship" />
          </div>
          {paused && (
            <div
              className="crt-content"
              style={{ background: "rgba(0,0,0,0.6)", zIndex: 5 }}
            >
              <div>
                <div className="pixel neon-yellow" style={{ fontSize: 22 }}>
                  EN PAUSA
                </div>
                <div
                  className="mono"
                  style={{
                    fontSize: 11,
                    color: "var(--ink-dim)",
                    marginTop: 10,
                    letterSpacing: "0.16em",
                  }}
                >
                  PULSA REANUDAR PARA CONTINUAR
                </div>
              </div>
            </div>
          )}
        </div>
        <div className="crt-bottom">
          <span className="led">SEÑAL OK</span>
          <span>{game.title} · CRT-83 · 60 HZ</span>
          <span>CARGA · 1MB</span>
        </div>
      </div>

      {over && (
        <GameOverModal
          score={score}
          name={playerName}
          saved={saved}
          onNameChange={(name) => setEditedName(name.toUpperCase().slice(0, MAX_NAME))}
          onSave={() => setSaved(true)}
          onRestart={restart}
        />
      )}
    </div>
  );
}

type GameOverModalProps = {
  score: number;
  name: string;
  saved: boolean;
  onNameChange: (name: string) => void;
  onSave: () => void;
  onRestart: () => void;
};

function GameOverModal({
  score,
  name,
  saved,
  onNameChange,
  onSave,
  onRestart,
}: GameOverModalProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    dialogRef.current?.focus();
  }, []);

  return (
    <div className="modal-bd">
      <div
        ref={dialogRef}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <h2 id={titleId}>FIN DEL JUEGO</h2>
        <div className="final-label">PUNTUACIÓN FINAL</div>
        <div className="final">{score.toLocaleString("es-ES")}</div>
        {saved ? (
          <div className="toast-saved" role="status">
            ▸ PUNTUACIÓN GUARDADA_
          </div>
        ) : (
          <form
            className="input-row"
            onSubmit={(e) => {
              e.preventDefault();
              onSave();
            }}
          >
            <input
              value={name}
              onChange={(e) => onNameChange(e.target.value)}
              placeholder="TUS INICIALES"
              aria-label="Nombre del jugador"
            />
            <button type="submit" className="btn yellow">
              GUARDAR PUNTUACIÓN
            </button>
          </form>
        )}
        <div className="actions">
          <button type="button" className="btn" onClick={onRestart}>
            JUGAR DE NUEVO
          </button>
          <Link href="/games" className="btn magenta">
            VOLVER AL VAULT
          </Link>
        </div>
      </div>
    </div>
  );
}
