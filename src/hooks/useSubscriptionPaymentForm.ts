"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/toast/ToastProvider";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { useSubscriptionPageState } from "@/hooks/useSubscriptionPageState";
import { subscriptionService } from "@/services/subscriptionService";
import { userService } from "@/services/userService";
import { useSubscriptionDraft } from "@/store/subscriptionDraftStore";
import { toApiAssetUrl } from "@/lib/apiAsset";
import type { JuridicalApplicationRequest, SubscriptionPlan } from "@/types/user";
import type { SubscriptionDraft } from "@/store/subscriptionDraftStore";
import { getUserErrorMessage } from "@/utils/userError";

export type PaymentFormMode = "new" | "existing" | "none";

function draftToRequest(draft: SubscriptionDraft): Omit<JuridicalApplicationRequest, "plan" | "payerName"> {
  const { form, countryCode, selectedClubId } = draft;
  const organizationCode =
    form.organizationType === "too" ? form.bin.trim() : form.iin.trim();
  const clubIdParsed =
    selectedClubId &&
    selectedClubId !== "none" &&
    selectedClubId !== "not_found" &&
    /^\d+$/.test(selectedClubId)
      ? Number(selectedClubId)
      : undefined;

  return {
    organizationName: form.organizationName.trim(),
    organizationType: form.organizationType as "too" | "ip",
    organizationCode,
    firstName: form.firstName.trim(),
    lastName: form.lastName.trim(),
    middleName: form.middleName.trim(),
    email: form.email.trim(),
    phone: form.phone.trim(),
    gender: form.gender,
    city: form.city.trim(),
    countryCode: countryCode.trim(),
    ...(clubIdParsed !== undefined ? { clubId: clubIdParsed } : {}),
  };
}

export function useSubscriptionPaymentForm() {
  const router = useRouter();
  const { showToast } = useToast();
  const { user, initialized, isAuthorized } = useRequireAuth();
  const draft = useSubscriptionDraft((s) => s.draft);
  const clearDraft = useSubscriptionDraft((s) => s.clearDraft);
  const pageState = useSubscriptionPageState(user, false, null);

  const [plan, setPlan] = useState<SubscriptionPlan | "">("");
  const [payerName, setPayerName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const trialAvailable = !user?.subscription;

  const mode: PaymentFormMode = useMemo(() => {
    if (draft) return "new";
    if (pageState.details?.canMarkPaid || pageState.details?.canPay) return "existing";
    return "none";
  }, [draft, pageState.details?.canMarkPaid, pageState.details?.canPay]);

  const qrImageSrc = toApiAssetUrl(pageState.paymentInfo.qrImageUrl);
  const hasQr = Boolean(qrImageSrc);

  // В режиме оплаты существующей заявки способ всегда «оплата по QR».
  const effectivePlan: SubscriptionPlan | "" = mode === "existing" ? "paid" : plan;
  const showQr = effectivePlan === "paid" && payerName.trim().length > 0;
  const canMarkPaid = showQr && hasQr;

  const canSubmit =
    effectivePlan === "trial" ? true : canMarkPaid && !isSubmitting;

  const submit = useCallback(async () => {
    if (effectivePlan === "") {
      showToast({
        variant: "error",
        title: "Выберите способ оформления",
        message: "Укажите пробный период или оплату по QR-коду.",
      });
      return;
    }
    if (effectivePlan === "paid" && payerName.trim().length === 0) {
      showToast({
        variant: "error",
        title: "Укажите плательщика",
        message: "Введите ФИО плательщика для оплаты по QR-коду.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === "existing") {
        await subscriptionService.markPaid(payerName);
      } else if (draft) {
        await userService.submitJuridicalApplication({
          ...draftToRequest(draft),
          plan: effectivePlan,
          ...(effectivePlan === "paid" ? { payerName: payerName.trim() } : {}),
        });
        clearDraft();
      }

      showToast({
        variant: "success",
        title: effectivePlan === "trial" ? "Заявка отправлена" : "Оплата отправлена",
        message:
          effectivePlan === "trial"
            ? "Заявка на пробный период передана на проверку."
            : "Данные и оплата переданы администратору на проверку.",
      });
      router.push("/profile/subscription");
    } catch (err) {
      showToast({
        variant: "error",
        title: "Ошибка",
        message: getUserErrorMessage(err, "Не удалось отправить заявку."),
      });
    } finally {
      setIsSubmitting(false);
    }
  }, [effectivePlan, payerName, mode, draft, clearDraft, router, showToast]);

  const back = useCallback(() => {
    router.push("/profile/subscription");
  }, [router]);

  return {
    loading: !initialized || pageState.loading,
    isAuthorized,
    user,
    mode,
    plan,
    setPlan,
    effectivePlan,
    trialAvailable,
    payerName,
    setPayerName,
    paymentInfo: pageState.paymentInfo,
    qrImageSrc,
    hasQr,
    showQr,
    canSubmit,
    isSubmitting,
    submit,
    back,
  };
}
