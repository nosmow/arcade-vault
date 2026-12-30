import { Reveal } from "@/components/reveal";

const PIXELS = 24;

export function Divider() {
  return (
    <Reveal className="about-divider" aria-hidden>
      <div className="div-bar" />
      <div className="div-pixels">
        {Array.from({ length: PIXELS }, (_, i) => (
          <span key={i} style={{ animationDelay: `${i * 80}ms` }} />
        ))}
      </div>
      <div className="div-bar" />
    </Reveal>
  );
}
