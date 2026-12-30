import { notFound } from "next/navigation";
import { GamePlayer } from "@/components/game-player";
import { GAMES } from "@/lib/games";

// Toda la pantalla depende del id: no hay estructura común que precargar.
export const instant = false;

export function generateStaticParams() {
  return GAMES.map(({ id }) => ({ id }));
}

export default async function GamePlayPage({ params }: PageProps<"/games/[id]/play">) {
  const { id } = await params;
  const game = GAMES.find((g) => g.id === id);
  if (!game) notFound();

  return <GamePlayer game={game} />;
}
