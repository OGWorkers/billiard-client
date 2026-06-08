"use client";

import { useEffect, useState } from "react";
import { GripVertical } from "lucide-react";
import { toast } from "sonner";

import type { TournamentPlayer } from "@/types/tournament";
import { UserAvatar } from "@/components/user/UserAvatar";
import PlayerTable from "@/components/list/PlayerTable";
import { getUserErrorMessage } from "@/utils/userError";

import "@/styles/tournaments/ParticipantsSeedPanel.css";

type Props = {
  players: TournamentPlayer[];
  canEdit: boolean;
  onReorder: (order: number[]) => Promise<void>;
};

export default function TournamentParticipantsPanel({
  players,
  canEdit,
  onReorder,
}: Props) {
  const [items, setItems] = useState<TournamentPlayer[]>(players);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setItems(players);
  }, [players]);

  if (!canEdit) {
    return <PlayerTable variant="tournament" players={players} />;
  }

  const moveItem = (from: number, to: number) => {
    if (from === to) return;
    setItems((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  };

  const handleDrop = async () => {
    const previous = players;
    const order = items.map((p) => p.userId);
    const unchanged = order.every((id, i) => id === previous[i]?.userId);
    if (unchanged) return;

    setSaving(true);
    try {
      await onReorder(order);
    } catch (error) {
      setItems(previous);
      toast.error(getUserErrorMessage(error, "Не удалось сохранить силу участников."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="seed-panel">
      <p className="seed-panel__hint">
        Перетащите игроков, чтобы задать силу (посев). Верхний — сильнейший.
      </p>
      <ul className={`seed-panel__list ${saving ? "seed-panel__list--saving" : ""}`}>
        {items.map((player, index) => {
          const name = `${player.lastName} ${player.firstName}`.trim();
          return (
            <li
              key={player.userId}
              className={`seed-panel__row ${dragIndex === index ? "seed-panel__row--dragging" : ""}`}
              draggable
              onDragStart={() => setDragIndex(index)}
              onDragEnter={() => {
                if (dragIndex !== null && dragIndex !== index) {
                  moveItem(dragIndex, index);
                  setDragIndex(index);
                }
              }}
              onDragOver={(event) => event.preventDefault()}
              onDragEnd={() => {
                setDragIndex(null);
                void handleDrop();
              }}
            >
              <GripVertical size={18} className="seed-panel__grip" aria-hidden />
              <span className="seed-panel__seed">{index + 1}</span>
              <UserAvatar photoUrl={player.photoUrl} alt={name} variant="table" />
              <span className="seed-panel__name">{name}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
