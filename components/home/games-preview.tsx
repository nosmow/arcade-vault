import Link from "next/link";
import { Reveal } from "@/components/home/reveal";
import { SectionHead } from "@/components/home/section-head";
import { GAMES } from "@/lib/games";

export function GamesPreview() {
  return (
    <Reveal className="home-section">
      <SectionHead kicker="// 02" title="JUEGOS DISPONIBLES AHORA" color="cyan" />
      <div className="mini-rail">
        {GAMES.slice(0, 6).map((game) => (
          <Link key={game.id} href={`/games/${game.id}`} className="mini-card">
            <div className="mini-cover">
              <div className={`cover-bg ${game.cover}`} />
            </div>
            <div className="mini-meta">
              <div className="mini-title">{game.title}</div>
              <div className="mini-cat">{game.cat}</div>
            </div>
          </Link>
        ))}
      </div>
      <div style={{ textAlign: "center", marginTop: 24 }}>
        <Link href="/games" className="btn lg">
          VER TODOS LOS JUEGOS →
        </Link>
      </div>
    </Reveal>
  );
}
