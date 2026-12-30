import { FeatureIcon, type FeatureKind } from "@/components/home/feature-icon";
import { Reveal } from "@/components/home/reveal";
import { SectionHead } from "@/components/home/section-head";

type Feature = {
  icon: FeatureKind;
  title: string;
  desc: string;
  color: "cyan" | "magenta" | "green" | "yellow";
};

const FEATURES: Feature[] = [
  {
    icon: "gamepad",
    title: "JUEGOS CLÁSICOS",
    desc: "Arkanoid, Tetris, Snake y muchos más. Los mejores arcades de todos los tiempos en un solo lugar.",
    color: "cyan",
  },
  {
    icon: "free",
    title: "100% GRATIS",
    desc: "Sin suscripciones, sin pagos ocultos. Todos los juegos disponibles de forma gratuita.",
    color: "yellow",
  },
  {
    icon: "trophy",
    title: "LADDER BOARDS",
    desc: "Compite con jugadores de todo el mundo. Escala el ranking y demuestra quién es el mejor.",
    color: "magenta",
  },
  {
    icon: "rocket",
    title: "SIEMPRE CRECIENDO",
    desc: "Agregamos nuevos juegos constantemente. Vuelve seguido, siempre habrá algo nuevo que jugar.",
    color: "green",
  },
];

export function Features() {
  return (
    <Reveal className="home-section">
      <SectionHead kicker="// 01" title="¿POR QUÉ ARCADE VAULT?" color="magenta" />
      <div className="feature-grid">
        {FEATURES.map(({ icon, title, desc, color }) => (
          <div key={icon} className={`feature-card ${color}`}>
            <FeatureIcon kind={icon} />
            <div className="ft-title pixel">{title}</div>
            <div className="ft-desc">{desc}</div>
          </div>
        ))}
      </div>
    </Reveal>
  );
}
