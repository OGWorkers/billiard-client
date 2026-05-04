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
        const pri = (s: string) => (s === "pending" ? 0 : 1);
        const p = pri(a.status) - pri(b.status);
        if (p !== 0) return p;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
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
        <h2 className="dashboard-section__title">Заявки на юрлицо</h2>
        <p className="dashboard-section__subtitle">
          Заявки пользователей на статус юридического лица (данные с сервера)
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
