import JuridicalRegisterRequestCard from "@/components/application/JuridicalRegisterRequestCard";

export default function DashboardRequestsSection() {
  return (
    <section className="dashboard-notifications">
      <div className="dashboard-section__header">
        <h2 className="dashboard-section__title">Новые заявки</h2>
        <p className="dashboard-section__subtitle">
          Заявки на регистрацию юридических лиц, ожидающие рассмотрения
        </p>
      </div>

      <div className="dashboard-requests-list">
        <JuridicalRegisterRequestCard />
      </div>
    </section>
  );
}
