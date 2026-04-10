import { User } from "@/types/user";
import Image from "next/image";
import Link from "next/link";

type PlayerCardProps = {
  player: User;
  rank: number;
};

export default function PlayerCard({ player, rank }: PlayerCardProps) {
  return (
    <Link
      className={`player-card player-card--rank-${rank}`}
      href={`/rating/${player.id}`}
      data-podium-rank={rank}
    >
      <span className="player-card__badge">TOP {rank}</span>
      <Image className="player-card__avatar" src={`https://picsum.photos/seed/avatar-${player.id + 1}/120/120`} alt={player.firstName} width={74} height={74} />
      <h3 className="player-card__name">{player.firstName}</h3>
      <p className="player-card__score">Рейтинг: {player.rating}</p>
      <div className={`player-card__pedestal player-card__pedestal--rank-${rank}`} aria-hidden="true" />
    </Link>
  );
}