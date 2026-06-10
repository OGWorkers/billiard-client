"use client";

import { useCallback, useEffect, useState } from "react";
import JuridicalRegisterRequestCard from "@/components/admin/dashbord/JuridicalRegisterRequestCard";
import LoadingSkeleton from "@/components/feedback/LoadingSkeleton";
import { Request, JuridicalRegisterRequestData } from "@/types/request";
import { adminService } from "@/services/admin/adminService";

function isUnauthorized(error: unknown): boolean {
  return (error as { response?: { status?: number } })?.response?.status === 401;
}

export default function DashboardRequestsSection() {
  const [requests, setRequests] = useState<Request<JuridicalRegisterRequestData>[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.getJuridicalRequests("all", 1, 10);
      const sorted = [...res.requests].sort((a, b) => {
        const pri = (s: string) => {
          if (s === "payment_pending") return 0;
          if (s === "pending" || s === "pending_review") return 1;
          if (s === "awaiting_payment" || s === "payment_rejected") return 2;
          return 3;
        };
        const p = pri(a.status) - pri(b.status);
        if (p !== 0) return p;
        const ts = (iso: string) => {
          const t = new Date(iso).getTime();
          return Number.isFinite(t) ? t : 0;
        };
        return ts(b.createdAt) - ts(a.createdAt);
      });
      setRequests(sorted as Request<JuridicalRegisterRequestData>[]);
    } catch (e) {
      if (isUnauthorized(e)) return;
      console.error(e);
      setError("Не удалось загрузить заявки.");
      setRequests([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  return (
    <section className="dashboard-notifications">
      <div className="dashboard-section__header">
        <h2 className="dashboard-section__title">Заявки на подписку</h2>
        <p className="dashboard-section__subtitle">
          Заявки пользователей на оформление подписки (данные с сервера)
        </p>
      </div>

      <div className="dashboard-requests-list dashboard-requests-list--top">
        {loading ? (
          <div className="dashboard-requests-list__loading" aria-busy="true" aria-label="Загрузка заявок">
            <LoadingSkeleton lines={4} className="dashboard-requests-list__skeleton" />
          </div>
        ) : error ? (
          <p className="dashboard-empty-state dashboard-empty-state--error" role="alert">
            {error}
          </p>
        ) : requests.length === 0 ? (
          <p className="dashboard-empty-state">Заявок пока нет.</p>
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
