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
      <div className="player-card__content">
        <span className="player-card__badge">TOP {rank}</span>
        <div className="player-card__avatar-wrap">
          <Image
            className="player-card__avatar"
            src={`https://picsum.photos/seed/avatar-${player.id + 1}/640/640`}
            alt={player.firstName}
            fill
            sizes="(max-width: 960px) 100vw, min(320px, 33vw)"
          />
        </div>
        <h3 className="player-card__name">{player.firstName}</h3>
        <p className="player-card__score">Рейтинг: {player.rating}</p>
      </div>
      <div className={`player-card__pedestal player-card__pedestal--rank-${rank}`} aria-hidden="true" />
    </Link>
  );
}