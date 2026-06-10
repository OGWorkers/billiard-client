"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { subscriptionService } from "@/services/subscriptionService";
import type { SubscriptionDetails, SubscriptionPaymentInfo } from "@/types/subscription";
import { DEFAULT_SUBSCRIPTION_PAYMENT_INFO } from "@/types/subscription";
import { resolveSubscriptionPageView } from "@/utils/organizerAccess";
import type { User } from "@/types/user";

export function useSubscriptionPageState(user: User | null, localSubmitted: boolean) {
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
      const [subscriptionDetails, info] = await Promise.all([
        subscriptionService.getMeSubscription(user),
        subscriptionService.getPaymentInfo(),
      ]);
      setDetails(subscriptionDetails);
      setPaymentInfo(info);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void load();
  }, [load]);

  const applicationStatus =
    applicationStatusOverride ?? details?.applicationStatus ?? null;

  const view = useMemo(
    () => resolveSubscriptionPageView(user, applicationStatus, localSubmitted),
    [user, applicationStatus, localSubmitted],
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
    paymentInfo,
    loading,
    view,
    markPaid,
    markingPaid,
    reload: load,
  };
}
