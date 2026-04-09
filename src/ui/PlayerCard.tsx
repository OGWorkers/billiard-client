import Image from "next/image";
import Link from "next/link";

type Player = {
  id: number;
  player: string;
  avatar: string;
  score: number;
};

type PlayerCardProps = {
  player: Player;
  rank: number;
};

export default function PlayerCard({ player, rank }: PlayerCardProps) {
  return (
    <Link className={`player-card player-card--rank-${rank}`} href={`/player/${player.id}`}>
      <span className="player-card__badge">TOP {rank}</span>
      <Image className="player-card__avatar" src={player.avatar} alt={player.player} width={74} height={74} />
      <h3 className="player-card__name">{player.player}</h3>
      <p className="player-card__score">Рейтинг: {player.score}</p>
      <div className={`player-card__pedestal player-card__pedestal--rank-${rank}`} aria-hidden="true" />
    </Link>
  );
}
