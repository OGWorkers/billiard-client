"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import JuridicalRegisterRequestCard from "@/components/admin/dashbord/JuridicalRegisterRequestCard";
import LoadingSkeleton from "@/components/feedback/LoadingSkeleton";
import type { JuridicalRegisterRequestData, Request } from "@/types/request";
import { adminService } from "@/services/admin/adminService";
import { parseFeedSortTime } from "@/services/profileBodyMapper";

function isUnauthorized(error: unknown): boolean {
  return (error as { response?: { status?: number } })?.response?.status === 401;
}

type DashboardSubscriptionsSectionProps = {
  limit?: number;
  compact?: boolean;
};

export default function DashboardSubscriptionsSection({
  limit = 50,
  compact = false,
}: DashboardSubscriptionsSectionProps) {
  const [requests, setRequests] = useState<Request<JuridicalRegisterRequestData>[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.getJuridicalRequests("all", 1, limit);
      const sorted = [...res.requests]
        .sort(
          (left, right) =>
            parseFeedSortTime(right.updatedAt || right.createdAt) -
            parseFeedSortTime(left.updatedAt || left.createdAt),
        )
        .map((request) => request as Request<JuridicalRegisterRequestData>);
      setRequests(sorted);
    } catch (e) {
      if (isUnauthorized(e)) return;
      console.error(e);
      setError("Не удалось загрузить заявки на подписку.");
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, [limit]);

  useEffect(() => {
    void fetchRequests();
  }, [fetchRequests]);

  const pendingCount = useMemo(
    () =>
      requests.filter(
        (request) =>
          request.status === "pending_review" ||
          request.status === "pending" ||
          request.status === "payment_pending",
      ).length,
    [requests],
  );

  return (
    <section className="dashboard-notifications">
      <div className="dashboard-section__header">
        <h2 className="dashboard-section__title">Подписки</h2>
        <p className="dashboard-section__subtitle">
          Заявки на оформление подписки — от новых к старым
          {!compact && requests.length > 0
            ? ` · всего ${requests.length}, на рассмотрении ${pendingCount}`
            : ""}
        </p>
      </div>

      <div className="dashboard-requests-list dashboard-requests-list--top">
        {loading ? (
          <div className="dashboard-requests-list__loading" aria-busy="true" aria-label="Загрузка подписок">
            <LoadingSkeleton lines={4} className="dashboard-requests-list__skeleton" />
          </div>
        ) : error ? (
          <p className="dashboard-empty-state dashboard-empty-state--error" role="alert">
            {error}
          </p>
        ) : requests.length === 0 ? (
          <p className="dashboard-empty-state">Заявок на подписку пока нет.</p>
        ) : (
          requests.map((request) => (
            <JuridicalRegisterRequestCard
              key={`jur-req-${request.id}-${request.status ?? ""}-${String(request.comment ?? "")}`}
              requestId={request.id}
              data={request.data}
              createdAt={request.createdAt}
              status={request.status}
              initialAdminMessage={request.comment}
              onSuccess={fetchRequests}
            />
          ))
        )}
      </div>
    </section>
  );
}
