"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { managerInvitationService } from "@/services/managerInvitationService";
import type { ManagerInvitation } from "@/types/managerInvitation";
import PrimaryButton from "@/components/button/PrimaryButton";
import ConfirmDialog from "@/components/feedback/ConfirmDialog";
import LoadingSkeleton from "@/components/feedback/LoadingSkeleton";
import { useToast } from "@/components/toast/ToastProvider";
import { getUserErrorMessage } from "@/utils/userError";
import {
  APPLICATION_DATE_LABEL,
  formatApplicationProfileDateOrDash,
} from "@/utils/formatDate";
import "@/styles/application/cards.css";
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

/** Регистр/формат статуса с API может отличаться от литералов типа. */
function invitationStatusNorm(status: ManagerInvitation["status"]): string {
  return String(status).toLowerCase();
}

function isInvitationApproved(status: ManagerInvitation["status"]): boolean {
  const s = invitationStatusNorm(status);
  return s === "accepted" || s === "approved";
}

type ManagerInvitationsPanelProps = {
  onInvitationsChanged?: () => void | Promise<void>;
};

export default function ManagerInvitationsPanel({
  onInvitationsChanged,
}: ManagerInvitationsPanelProps) {
  const { showToast } = useToast();
  const [incoming, setIncoming] = useState<ManagerInvitation[]>([]);
  const [outgoing, setOutgoing] = useState<ManagerInvitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState<number | null>(null);
  const [cancelInviteId, setCancelInviteId] = useState<number | null>(null);
  const [respondDialog, setRespondDialog] = useState<{
    id: number;
    action: "approved" | "rejected";
  } | null>(null);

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

  const confirmInvitationResponse = async () => {
    if (!respondDialog) return;
    const { id, action } = respondDialog;
    setActingId(id);
    try {
      await managerInvitationService.respond(id, action);
      showToast({
        variant: "success",
        message:
          action === "approved"
            ? "Вы приняли приглашение стать руководителем клуба."
            : "Приглашение отклонено.",
      });
      await load();
      await onInvitationsChanged?.();
      setRespondDialog(null);
    } catch (e) {
      showToast({
        variant: "error",
        message: getUserErrorMessage(e, "Не удалось обработать приглашение."),
      });
    } finally {
      setActingId(null);
    }
  };

  const confirmCancelOutgoing = async () => {
    if (cancelInviteId == null) return;
    const id = cancelInviteId;
    setActingId(id);
    try {
      await managerInvitationService.cancelOutgoing(id);
      showToast({
        variant: "success",
        message: "Приглашение отозвано.",
      });
      await load();
      await onInvitationsChanged?.();
      setCancelInviteId(null);
    } catch (e) {
      showToast({
        variant: "error",
        message: getUserErrorMessage(e, "Не удалось отменить приглашение."),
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
                    <span className="application-card__status-chip application-card__status-chip--pending">
                      Ожидание
                    </span>
                    <div className="manager-invitations-panel__actions">
                      <PrimaryButton
                        text={busy ? "…" : "Отклонить"}
                        onClick={() => setRespondDialog({ id: inv.id, action: "rejected" })}
                        disabled={busy}
                        className="application-card__button application-card__button--decline"
                      />
                      <PrimaryButton
                        text={busy ? "…" : "Принять"}
                        onClick={() => setRespondDialog({ id: inv.id, action: "approved" })}
                        disabled={expired || busy}
                        className="application-card__button application-card__button--approve"
                      />
                    </div>
                  </div>
                </div>
                <div className="manager-invitations-panel__footer">
                  <div className="profile-tournament-application-card__footer">
                    <span className="profile-tournament-application-card__footer-label">
                      {APPLICATION_DATE_LABEL.validUntil}
                      {expired ? " (срок истёк)" : ""}
                    </span>
                    <time
                      className={expired ? "manager-invitations-panel__footer--expired" : undefined}
                      dateTime={inv.expiresAt}
                    >
                      {formatApplicationProfileDateOrDash(inv.expiresAt)}
                    </time>
                  </div>
                </div>
              </article>
            </li>
          );
        })}

        {outgoingPending.map((inv) => {
          const busy = actingId === inv.id;
          return (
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
                    <div className="manager-invitations-panel__actions">
                      <PrimaryButton
                        text={busy ? "…" : "Отменить"}
                        onClick={() => setCancelInviteId(inv.id)}
                        disabled={busy}
                        className="application-card__button application-card__button--decline manager-invitations-panel__cancel-invite"
                      />
                    </div>
                  </div>
                </div>
                <div className="manager-invitations-panel__footer">
                  <div className="profile-tournament-application-card__footer">
                    <span className="profile-tournament-application-card__footer-label">
                      {APPLICATION_DATE_LABEL.validUntil}
                    </span>
                    <time dateTime={inv.expiresAt}>
                      {formatApplicationProfileDateOrDash(inv.expiresAt)}
                    </time>
                  </div>
                </div>
              </article>
            </li>
          );
        })}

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
                      isInvitationApproved(inv.status)
                        ? "application-card__status-chip--approved"
                        : "application-card__status-chip--rejected"
                    }`}
                  >
                    {isInvitationApproved(inv.status) ? "Принято" : "Отклонено"}
                  </span>
                </div>
              </div>
              <div className="manager-invitations-panel__footer">
                <div className="profile-tournament-application-card__footer">
                  <span className="profile-tournament-application-card__footer-label">
                    {APPLICATION_DATE_LABEL.decision}
                  </span>
                  <time dateTime={inv.updatedAt}>
                    {formatApplicationProfileDateOrDash(inv.updatedAt)}
                  </time>
                </div>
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
                      isInvitationApproved(inv.status)
                        ? "application-card__status-chip--approved"
                        : "application-card__status-chip--rejected"
                    }`}
                  >
                    {isInvitationApproved(inv.status) ? "Принято" : "Отменено"}
                  </span>
                </div>
              </div>
              <div className="manager-invitations-panel__footer">
                <div className="profile-tournament-application-card__footer">
                  <span className="profile-tournament-application-card__footer-label">
                    {APPLICATION_DATE_LABEL.decision}
                  </span>
                  <time dateTime={inv.updatedAt}>
                    {formatApplicationProfileDateOrDash(inv.updatedAt)}
                  </time>
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>

      <ConfirmDialog
        isOpen={respondDialog != null}
        title={
          respondDialog?.action === "approved"
            ? "Принять приглашение?"
            : "Отклонить приглашение?"
        }
        description={
          respondDialog?.action === "approved"
            ? "Вы станете совместным руководителем этого клуба в приложении."
            : "Приглашение будет отклонено. Отправитель увидит статус в исходящих приглашениях."
        }
        confirmText={respondDialog?.action === "approved" ? "Принять" : "Отклонить"}
        cancelText="Закрыть"
        pendingConfirmText={
          respondDialog?.action === "approved" ? "Принимаем…" : "Отклоняем…"
        }
        isConfirming={
          respondDialog != null && actingId !== null && actingId === respondDialog.id
        }
        onCancel={() => {
          if (actingId !== null) return;
          setRespondDialog(null);
        }}
        onConfirm={() => void confirmInvitationResponse()}
      />

      <ConfirmDialog
        isOpen={cancelInviteId != null}
        title="Отозвать приглашение?"
        description="Получатель больше не увидит это приглашение во входящих."
        confirmText="Отозвать"
        cancelText="Закрыть"
        pendingConfirmText="Отзываем…"
        isConfirming={actingId !== null && actingId === cancelInviteId}
        onCancel={() => {
          if (actingId !== null) return;
          setCancelInviteId(null);
        }}
        onConfirm={() => void confirmCancelOutgoing()}
      />
    </section>
  );
}
