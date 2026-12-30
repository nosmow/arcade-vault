import Link from "next/link";

export default function Home() {
  return (
    <div className="fade-in">
      <section className="av-hero">
        <h1>EL ARCADE CLÁSICO ESTÁ DE VUELTA</h1>
        <Link href="/games" className="btn xl">
          ▶ EXPLORAR JUEGOS
        </Link>
      </section>
    </div>
  );
}
