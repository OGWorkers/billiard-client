"use client";

import JuridicalRegisterRequestCard from "@/components/admin/dashbord/JuridicalRegisterRequestCard";
import { requestService } from "@/services/requestService";
import { GetRequestsResponse } from "@/types/request";
import { useState, useEffect } from "react";

export default function DashboardRequestsSection() {
  const [juridicalRegisterRequests, setJuridicalRegisterRequests] =
    useState<GetRequestsResponse | null>(null);

  useEffect(() => {
    setJuridicalRegisterRequests({
      requests: [
        {
          id: 1,
          type: "register_juridical",
          status: "pending",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          userId: "user123",
          data: {
            firstName: "Иван",
            lastName: "Иванов",
            middleName: "Иванович",
            organizationName: "ИП Ромашка",
            businessIdNumber: "",
            individualIdNumber: "987654321",
            phone: "+7 123 456 7890",
            email: "ivan.ivanov@example.com",
          },
          comment: "",
        },
        {
          id: 2,
          type: "register_juridical",
          status: "pending",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          userId: "user13",
          data: {
            firstName: "Иван",
            lastName: "Иванов",
            middleName: "Иванович",
            organizationName: "ИП Ромашка",
            businessIdNumber: "",
            individualIdNumber: "987654321",
            phone: "+7 123 456 7890",
            email: "ivan.ivanov@example.com",
          },
          comment: "",
        },
        {
          id: 3,
          type: "register_juridical",
          status: "pending",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          userId: "user13",
          data: {
            firstName: "Иван",
            lastName: "Иванов",
            middleName: "Иванович",
            organizationName: "ИП Ромашка",
            businessIdNumber: "",
            individualIdNumber: "987654321",
            phone: "+7 123 456 7890",
            email: "ivan.ivanov@example.com",
          },
          comment: "",
        },
      ],
      total: 0,
      page: 1,
      limit: 5,
    });
  }, []);

  // useEffect(() => {
  //   const loadRequests = async () => {
  //     try {
  //       const data = await requestService.admin.getRequests(
  //         "register_juridical",
  //         "pending",
  //         1,
  //         5,
  //       );
  //       setJuridicalRegisterRequests(data);
  //     } catch (error) {
  //       console.error("Ошибка при загрузке заявок:", error);
  //     }
  //   };

  //   loadRequests();
  // }, []);

  return (
    <section className="dashboard-notifications">
      <div className="dashboard-section__header">
        <h2 className="dashboard-section__title">Новые заявки</h2>
        <p className="dashboard-section__subtitle">
          Заявки на регистрацию юридических лиц, ожидающие рассмотрения
        </p>
      </div>

      <div className="dashboard-requests-list">
        {juridicalRegisterRequests?.requests.map((request) => (
          <JuridicalRegisterRequestCard key={request.id} data={request.data} createdAt={request.createdAt} status={request.status}/>
        ))}
      </div>
    </section>
  );
}
