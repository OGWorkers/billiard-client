"use client";

import JuridicalRegisterRequestCard from "@/components/admin/dashbord/JuridicalRegisterRequestCard";
import { Request } from "@/types/request";
import { JuridicalRegisterRequestData } from "@/types/request";
import { useState } from "react";

const MOCK_REQUESTS: { requests: Request<JuridicalRegisterRequestData>[]; total: number; page: number; limit: number } = {
  requests: [
    {
      id: 1,
      type: "register_juridical",
      status: "pending",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      userId: 60,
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
      userId: 61,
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
      userId: 62,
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
};

export default function DashboardRequestsSection() {
  const [juridicalRegisterRequests] =
    useState<{ requests: Request<JuridicalRegisterRequestData>[]; total: number; page: number; limit: number } | null>(MOCK_REQUESTS);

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
