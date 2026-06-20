"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import ClubApplicationRequestCard from "@/components/admin/dashbord/ClubApplicationRequestCard";
import LoadingSkeleton from "@/components/feedback/LoadingSkeleton";
import type { CreateClubRequestData, Request } from "@/types/request";
import { adminService } from "@/services/admin/adminService";
import { parseFeedSortTime } from "@/services/profileBodyMapper";

function isUnauthorized(error: unknown): boolean {
  return (error as { response?: { status?: number } })?.response?.status === 401;
}

type DashboardClubApplicationsSectionProps = {
  limit?: number;
  compact?: boolean;
};

export default function DashboardClubApplicationsSection({
  limit = 50,
  compact = false,
}: DashboardClubApplicationsSectionProps) {
  const [requests, setRequests] = useState<Request<CreateClubRequestData>[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.getClubApplications("all", 1, limit);
      const sorted = [...res.requests].sort(
        (left, right) =>
          parseFeedSortTime(right.updatedAt || right.createdAt) -
          parseFeedSortTime(left.updatedAt || left.createdAt),
      );
      setRequests(sorted);
    } catch (e) {
      if (isUnauthorized(e)) return;
      setError("Не удалось загрузить заявки на создание клубов.");
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, [limit]);

  useEffect(() => {
    void fetchRequests();
  }, [fetchRequests]);

  const pendingCount = useMemo(
    () => requests.filter((request) => request.status === "pending_review").length,
    [requests],
  );

  return (
    <section className="dashboard-notifications">
      <div className="dashboard-section__header">
        <h2 className="dashboard-section__title">Создание клубов</h2>
        <p className="dashboard-section__subtitle">
          Заявки на добавление клуба — от новых к старым
          {!compact && requests.length > 0
            ? ` · всего ${requests.length}, на рассмотрении ${pendingCount}`
            : ""}
        </p>
      </div>

      <div className="dashboard-requests-list dashboard-requests-list--top">
        {loading ? (
          <div className="dashboard-requests-list__loading" aria-busy="true" aria-label="Загрузка заявок на клубы">
            <LoadingSkeleton lines={4} className="dashboard-requests-list__skeleton" />
          </div>
        ) : error ? (
          <p className="dashboard-empty-state dashboard-empty-state--error" role="alert">
            {error}
          </p>
        ) : requests.length === 0 ? (
          <p className="dashboard-empty-state">Заявок на создание клубов пока нет.</p>
        ) : (
          requests.map((request) => (
            <ClubApplicationRequestCard
              key={`club-req-${request.id}-${request.status}`}
              requestId={request.id}
              data={request.data}
              createdAt={request.createdAt}
              status={request.status}
              initialAdminMessage={request.comment}
              applicantName={request.relatedId}
              onSuccess={fetchRequests}
            />
          ))
        )}
      </div>
    </section>
  );
}
