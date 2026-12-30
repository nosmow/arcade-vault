"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession } from "@/components/session-provider";
import { GAMES } from "@/lib/games";
import { seededScores } from "@/lib/scores";

export function HallOfFame() {
  const { user } = useSession();
  const [game, setGame] = useState(GAMES[0]);
  const rows = seededScores(game.id.length * 23 + 7, 12);
  const [gold, silver, bronze] = rows;

  // Marca de ejemplo del usuario, con el mismo cálculo que la plantilla.
  const yourRank = 8 + (game.id.length % 4);
  const yourScore = rows[5].score - 2400;

  return (
    <div className="av-hall fade-in">
      <div className="hall-head">
        <h1>SALÓN DE LA FAMA</h1>
        <p className="pixel" style={{ fontSize: 10 }}>
          LOS NOMBRES QUE NUNCA SE BORRAN DE LA PANTALLA
        </p>
      </div>

      <div className="hall-tabs" role="group" aria-label="Juegos">
        {GAMES.map((g) => (
          <button
            key={g.id}
            type="button"
            className={g.id === game.id ? "chip active" : "chip"}
            aria-pressed={g.id === game.id}
            onClick={() => setGame(g)}
          >
            {g.title}
          </button>
        ))}
      </div>

      <div className="podium">
        <div className="podium-slot silver">
          <div className="rank-num">02</div>
          <div className="name">{silver.name}</div>
          <div className="score">{silver.score.toLocaleString("es-ES")}</div>
          <div className="date">{silver.date}</div>
        </div>
        <div className="podium-slot gold">
          <div
            className="pixel"
            style={{ fontSize: 9, color: "var(--gold)", letterSpacing: "0.18em" }}
          >
            CAMPEÓN
          </div>
          <div className="rank-num" style={{ fontSize: 36, marginTop: 4 }}>
            01
          </div>
          <div className="name">{gold.name}</div>
          <div className="score" style={{ fontSize: 20 }}>
            {gold.score.toLocaleString("es-ES")}
          </div>
          <div className="date">{gold.date}</div>
        </div>
        <div className="podium-slot bronze">
          <div className="rank-num">03</div>
          <div className="name">{bronze.name}</div>
          <div className="score">{bronze.score.toLocaleString("es-ES")}</div>
          <div className="date">{bronze.date}</div>
        </div>
      </div>

      <div className="hall-table">
        <div className="th">
          <div>RANGO</div>
          <div>JUGADOR</div>
          <div>PUNTUACIÓN</div>
          <div>FECHA</div>
        </div>
        {rows.map((row, i) => (
          <div
            key={row.name}
            className={row.rank <= 3 ? `tr top${row.rank}` : "tr"}
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <div className="rk">#{String(row.rank).padStart(2, "0")}</div>
            <div className="pl">{row.name}</div>
            <div className="sc">{row.score.toLocaleString("es-ES")}</div>
            <div className="dt">{row.date}</div>
          </div>
        ))}
        {user && (
          <>
            <div className="tr you-label">▸ TU MEJOR MARCA EN {game.title}</div>
            <div className="tr you" style={{ animationDelay: `${rows.length * 50 + 50}ms` }}>
              <div className="rk" style={{ color: "var(--yellow)" }}>
                #{String(yourRank).padStart(2, "0")}
              </div>
              <div className="pl" style={{ color: "var(--yellow)" }}>
                {user.name}
              </div>
              <div
                className="sc"
                style={{ color: "var(--yellow)", textShadow: "0 0 6px rgba(245,255,0,0.5)" }}
              >
                {yourScore.toLocaleString("es-ES")}
              </div>
              <div className="dt">11/05/2026</div>
            </div>
          </>
        )}
      </div>

      <div style={{ textAlign: "center", marginTop: 32 }}>
        <Link href="/games" className="btn lg">
          VOLVER A LA BIBLIOTECA
        </Link>
      </div>
    </div>
  );
}
