"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { authService } from "@/services/authService";
import { subscriptionService } from "@/services/subscriptionService";
import type { SubscriptionDetails, SubscriptionPaymentInfo } from "@/types/subscription";
import { DEFAULT_SUBSCRIPTION_PAYMENT_INFO } from "@/types/subscription";
import { useUserAuth } from "@/hooks/useUserAuth";
import { useAuth } from "@/store/authStore";
import {
  mergeSubscriptionForDisplay,
  resolveSubscriptionPageView,
} from "@/utils/organizerAccess";
import type { User } from "@/types/user";

export function useSubscriptionPageState(
  user: User | null,
  localSubmitted: boolean,
  requestedPlan: "trial" | "paid" | null = null,
) {
  const { setUser } = useUserAuth();
  const [details, setDetails] = useState<SubscriptionDetails | null>(null);
  const [paymentInfo, setPaymentInfo] = useState<SubscriptionPaymentInfo>(
    DEFAULT_SUBSCRIPTION_PAYMENT_INFO,
  );
  const [loading, setLoading] = useState(true);
  const [markingPaid, setMarkingPaid] = useState(false);
  const [applicationStatusOverride, setApplicationStatusOverride] = useState<
    SubscriptionDetails["applicationStatus"] | null
  >(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const currentUser = useAuth.getState().user;
      const [subscriptionDetails, info] = await Promise.all([
        subscriptionService.getMeSubscription(currentUser),
        subscriptionService.getPaymentInfo(),
      ]);
      setDetails(subscriptionDetails);
      setPaymentInfo(info);
      try {
        const freshUser = await authService.me();
        setUser(freshUser);
      } catch {
        // профиль обновится при следующем init
      }
    } finally {
      setLoading(false);
    }
  }, [setUser]);

  useEffect(() => {
    void load();
  }, [load]);

  const applicationStatus =
    applicationStatusOverride ?? details?.applicationStatus ?? null;

  const view = useMemo(
    () =>
      resolveSubscriptionPageView(user, applicationStatus, localSubmitted, details, requestedPlan),
    [user, applicationStatus, localSubmitted, details, requestedPlan],
  );

  const displaySubscription = useMemo(
    () => mergeSubscriptionForDisplay(details, user),
    [details, user],
  );

  const markPaid = useCallback(async () => {
    setMarkingPaid(true);
    try {
      await subscriptionService.markPaid();
      setApplicationStatusOverride("payment_pending");
      await load();
    } finally {
      setMarkingPaid(false);
    }
  }, [load]);

  return {
    details,
    displaySubscription,
    paymentInfo,
    loading,
    view,
    markPaid,
    markingPaid,
    reload: load,
  };
}
