"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { managerInvitationService } from "@/services/managerInvitationService";
import type { ManagerInvitation } from "@/types/managerInvitation";
import PrimaryButton from "@/components/button/PrimaryButton";
import SecondaryButton from "@/components/button/SecondaryButton";
import LoadingSkeleton from "@/components/feedback/LoadingSkeleton";
import { useToast } from "@/components/toast/ToastProvider";
import { getUserErrorMessage } from "@/utils/userError";
import "@/styles/profile/ManagerInvitationsPanel.css";

function formatPerson(inv: ManagerInvitation, role: "sender" | "recipient"): string {
  const p = role === "sender" ? inv.sender : inv.recipient;
  const fb = role === "sender" ? inv.senderId : inv.recipientId;
  if (p?.lastName || p?.firstName) {
    return [p.lastName, p.firstName].filter(Boolean).join(" ");
  }
  return `Пользователь #${fb}`;
}

function isExpired(iso: string): boolean {
  const t = Date.parse(iso);
  return Number.isFinite(t) ? t < Date.now() : false;
}

function formatDateShort(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("ru-RU", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Одна строка, удобно читать слева направо в правом нижнем углу карточки. */
function formatExpiresLine(iso: string, expired: boolean): string {
  const main = formatDateShort(iso);
  return expired
    ? `Действительно до: ${main} (срок истёк)`
    : `Действительно до: ${main}`;
}

export default function ManagerInvitationsPanel() {
  const { showToast } = useToast();
  const [incoming, setIncoming] = useState<ManagerInvitation[]>([]);
  const [outgoing, setOutgoing] = useState<ManagerInvitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [inc, out] = await Promise.all([
        managerInvitationService.getIncoming(),
        managerInvitationService.getOutgoing(),
      ]);
      setIncoming(inc);
      setOutgoing(out);
    } catch {
      setIncoming([]);
      setOutgoing([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const {
    incomingPending,
    incomingResolved,
    outgoingPending,
    outgoingResolved,
  } = useMemo(() => {
    const incP = incoming.filter((i) => i.status === "pending");
    const incR = incoming.filter((i) => i.status !== "pending");
    const outP = outgoing.filter((i) => i.status === "pending");
    const outR = outgoing.filter((i) => i.status !== "pending");
    return {
      incomingPending: incP,
      incomingResolved: incR,
      outgoingPending: outP,
      outgoingResolved: outR,
    };
  }, [incoming, outgoing]);

  const hasAny =
    incoming.length > 0 || outgoing.length > 0;

  const handleRespond = async (id: number, status: "accepted" | "rejected") => {
    setActingId(id);
    try {
      await managerInvitationService.respond(id, status);
      showToast({
        variant: "success",
        message:
          status === "accepted"
            ? "Вы приняли приглашение стать руководителем клуба."
            : "Приглашение отклонено.",
      });
      await load();
    } catch (e) {
      showToast({
        variant: "error",
        message: getUserErrorMessage(e, "Не удалось обработать приглашение."),
      });
    } finally {
      setActingId(null);
    }
  };

  if (loading) {
    return (
      <div className="manager-invitations-panel manager-invitations-panel--loading">
        <LoadingSkeleton lines={3} />
      </div>
    );
  }

  if (!hasAny) {
    return null;
  }

  return (
    <section className="manager-invitations-panel" aria-labelledby="manager-invitations-heading">


      <ul className="manager-invitations-panel__list">
        {incomingPending.map((inv) => {
          const expired = isExpired(inv.expiresAt);
          const busy = actingId === inv.id;
          return (
            <li key={inv.id}>
              <article className="application-card manager-invitations-panel__card">
                <div className="manager-invitations-panel__top">
                  <div className="manager-invitations-panel__main">
                    <h4 className="manager-invitations-panel__card-title">Входящее приглашение</h4>
                    <p className="manager-invitations-panel__line">
                      Клуб:{" "}
                      <Link href={`/club/${inv.clubSlug || inv.clubId}`} className="manager-invitations-panel__link">
                        {inv.clubName}
                      </Link>
                    </p>
                    <p className="manager-invitations-panel__line">От: {formatPerson(inv, "sender")}</p>
                  </div>
                  <div className="manager-invitations-panel__rail">
                    <div className="manager-invitations-panel__actions">
                      <PrimaryButton
                        text={busy ? "…" : "Принять"}
                        onClick={() => void handleRespond(inv.id, "accepted")}
                        disabled={expired || busy}
                      />
                      <SecondaryButton
                        text={busy ? "…" : "Отклонить"}
                        onClick={() => void handleRespond(inv.id, "rejected")}
                        disabled={busy}
                      />
                    </div>
                  </div>
                </div>
                <div className="manager-invitations-panel__footer">
                  <time
                    className={expired ? "manager-invitations-panel__footer--expired" : undefined}
                    dateTime={inv.expiresAt}
                  >
                    {formatExpiresLine(inv.expiresAt, expired)}
                  </time>
                </div>
              </article>
            </li>
          );
        })}

        {outgoingPending.map((inv) => (
          <li key={`out-p-${inv.id}`}>
            <article className="application-card manager-invitations-panel__card">
              <div className="manager-invitations-panel__top">
                <div className="manager-invitations-panel__main">
                  <h4 className="manager-invitations-panel__card-title">Приглашение руководителю</h4>
                  <p className="manager-invitations-panel__line">
                    Клуб:{" "}
                    <Link href={`/club/${inv.clubSlug || inv.clubId}`} className="manager-invitations-panel__link">
                      {inv.clubName}
                    </Link>
                  </p>
                  <p className="manager-invitations-panel__line">
                    Кому: {formatPerson(inv, "recipient")}
                  </p>
                </div>
                <div className="manager-invitations-panel__rail">
                  <span className="application-card__status-chip application-card__status-chip--pending">
                    Ожидание
                  </span>
                </div>
              </div>
              <div className="manager-invitations-panel__footer">
                <time dateTime={inv.expiresAt}>{formatExpiresLine(inv.expiresAt, false)}</time>
              </div>
            </article>
          </li>
        ))}

        {incomingResolved.map((inv) => (
          <li key={`in-done-${inv.id}`}>
            <article className="application-card manager-invitations-panel__card">
              <div className="manager-invitations-panel__top">
                <div className="manager-invitations-panel__main">
                  <h4 className="manager-invitations-panel__card-title">Входящее приглашение</h4>
                  <p className="manager-invitations-panel__line">
                    Клуб:{" "}
                    <Link href={`/club/${inv.clubSlug || inv.clubId}`} className="manager-invitations-panel__link">
                      {inv.clubName}
                    </Link>
                  </p>
                  <p className="manager-invitations-panel__line">От: {formatPerson(inv, "sender")}</p>
                </div>
                <div className="manager-invitations-panel__rail">
                  <span
                    className={`application-card__status-chip ${
                      inv.status === "accepted"
                        ? "application-card__status-chip--approved"
                        : "application-card__status-chip--rejected"
                    }`}
                  >
                    {inv.status === "accepted" ? "Принято" : "Отклонено"}
                  </span>
                </div>
              </div>
              <div className="manager-invitations-panel__footer">
                <time dateTime={inv.updatedAt}>
                  Решение: {formatDateShort(inv.updatedAt)}
                </time>
              </div>
            </article>
          </li>
        ))}

        {outgoingResolved.map((inv) => (
          <li key={`out-done-${inv.id}`}>
            <article className="application-card manager-invitations-panel__card">
              <div className="manager-invitations-panel__top">
                <div className="manager-invitations-panel__main">
                  <h4 className="manager-invitations-panel__card-title">Приглашение руководителю</h4>
                  <p className="manager-invitations-panel__line">
                    Клуб:{" "}
                    <Link href={`/club/${inv.clubSlug || inv.clubId}`} className="manager-invitations-panel__link">
                      {inv.clubName}
                    </Link>
                  </p>
                  <p className="manager-invitations-panel__line">
                    Кому: {formatPerson(inv, "recipient")}
                  </p>
                </div>
                <div className="manager-invitations-panel__rail">
                  <span
                    className={`application-card__status-chip ${
                      inv.status === "accepted"
                        ? "application-card__status-chip--approved"
                        : "application-card__status-chip--rejected"
                    }`}
                  >
                    {inv.status === "accepted"
                      ? "Принято получателем"
                      : "Отклонено получателем"}
                  </span>
                </div>
              </div>
              <div className="manager-invitations-panel__footer">
                <time dateTime={inv.updatedAt}>
                  Ответ: {formatDateShort(inv.updatedAt)}
                </time>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
