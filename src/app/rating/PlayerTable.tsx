"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";

type Rating = {
  id: number;
  player: string;
  avatar: string;
  location: string;
  score: number;
  title: string;
  wins: number;
  matches: number;
  winRate: string;
  change: "up" | "down" | "same";
  gender: "male" | "female";
  discipline: "Снукер" | "Пирамида" | "Пул" | "Китайский бильярд";
};

type PlayerTableProps = {
  players: Rating[];
  offset?: number;
};

const changeSymbolMap: Record<Rating["change"], string> = {
  up: "↑",
  down: "↓",
  same: "•",
};

export default function PlayerTable({ players, offset = 0 }: PlayerTableProps) {
  const router = useRouter();

  return (
    <div className="player-table-wrapper">
      <table className="player-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Изм.</th>
            <th>Игрок</th>
            <th>Откуда</th>
            <th>Рейтинг</th>
            <th>Звание/разряд</th>
            <th>Победы</th>
            <th>Матчи</th>
            <th>% побед</th>
          </tr>
        </thead>
        <tbody>
          {players.map((item, index) => (
            <tr
              key={item.id}
              className="player-table__row"
              onClick={() => void router.push(`/rating/${item.id}`)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  void router.push(`/rating/${item.id}`);
                }
              }}
              tabIndex={0}
              role="button"
              aria-label={`Открыть профиль ${item.player}`}
            >
              <td>{offset + index + 1}</td>
              <td>
                <span className={`table-change table-change--${item.change}`}>{changeSymbolMap[item.change]}</span>
              </td>
              <td>
                <div className="player-table__user">
                  <Image src={item.avatar} alt={item.player} width={34} height={34} />
                  <span className="player-table__link">{item.player}</span>
                </div>
              </td>
              <td>{item.location}</td>
              <td>{item.score}</td>
              <td>{item.title}</td>
              <td>{item.wins}</td>
              <td>{item.matches}</td>
              <td>{item.winRate}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}