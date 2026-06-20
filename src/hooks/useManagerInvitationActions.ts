"use client";

import { useCallback, useState } from "react";
import { useToast } from "@/components/toast/ToastProvider";
import { managerInvitationService } from "@/services/managerInvitationService";
import { getUserErrorMessage } from "@/utils/userError";

export function useManagerInvitationActions(onChanged?: () => void | Promise<void>) {
  const { showToast } = useToast();
  const [actingId, setActingId] = useState<number | null>(null);
  const [cancelInviteId, setCancelInviteId] = useState<number | null>(null);
  const [respondDialog, setRespondDialog] = useState<{
    id: number;
    action: "approved" | "rejected";
  } | null>(null);

  const confirmInvitationResponse = useCallback(async () => {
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
      await onChanged?.();
      setRespondDialog(null);
    } catch (e) {
      showToast({
        variant: "error",
        message: getUserErrorMessage(e, "Не удалось обработать приглашение."),
      });
    } finally {
      setActingId(null);
    }
  }, [onChanged, respondDialog, showToast]);

  const confirmCancelOutgoing = useCallback(async () => {
    if (cancelInviteId == null) return;
    const id = cancelInviteId;
    setActingId(id);
    try {
      await managerInvitationService.cancelOutgoing(id);
      showToast({
        variant: "success",
        message: "Приглашение отозвано.",
      });
      await onChanged?.();
      setCancelInviteId(null);
    } catch (e) {
      showToast({
        variant: "error",
        message: getUserErrorMessage(e, "Не удалось отменить приглашение."),
      });
    } finally {
      setActingId(null);
    }
  }, [cancelInviteId, onChanged, showToast]);

  return {
    actingId,
    respondDialog,
    setRespondDialog,
    cancelInviteId,
    setCancelInviteId,
    confirmInvitationResponse,
    confirmCancelOutgoing,
  };
}
