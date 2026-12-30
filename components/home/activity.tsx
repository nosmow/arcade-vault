import Link from "next/link";
import { Reveal } from "@/components/home/reveal";
import { SectionHead } from "@/components/home/section-head";
import { RECENT_SCORES, TOP_PLAYERS } from "@/lib/home";

export function Activity() {
  return (
    <Reveal className="home-section">
      <SectionHead kicker="// 03" title="ACTIVIDAD EN VIVO" color="yellow" />
      <div className="activity-grid">
        <div className="activity-card">
          <div className="ac-head">
            <div className="ac-title pixel">▸ ÚLTIMAS PUNTUACIONES</div>
          </div>
          <div className="ticker">
            {RECENT_SCORES.map(({ player, game, score, time, color }, i) => (
              <div
                key={player}
                className="tick-row"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <span className={`tk-p neon-${color}`}>{player}</span>
                <span className="tk-mid">▸ {game}</span>
                <span className="tk-s">+{score.toLocaleString("es-ES")}</span>
                <span className="tk-t">{time}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="activity-card">
          <div className="ac-head">
            <div className="ac-title pixel neon-magenta">▸ TOP JUGADORES · HOY</div>
            <Link href="/hall-of-fame" className="lb-link">
              VER SALÓN →
            </Link>
          </div>
          <div className="top-list">
            {TOP_PLAYERS.map(({ rank, player, score }) => (
              <div key={rank} className={rank <= 3 ? `top-row top${rank}` : "top-row"}>
                <span className="tp-rk">#{String(rank).padStart(2, "0")}</span>
                <span className="tp-p">{player}</span>
                <span className="tp-s">{score.toLocaleString("es-ES")}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Reveal>
  );
}
