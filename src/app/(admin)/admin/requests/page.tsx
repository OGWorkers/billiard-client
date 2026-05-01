import DashboardRequestsSection from "@/components/admin/dashbord/DashboardRequestsSection";
import "@/styles/admin/AdminDashboard.css";

export default function AdminRequestsPage() {
  return (
    <div className="admin-dashboard">
      <div className="admin-dashboard__heading">
        <h1 className="admin-dashboard__title">Заявки</h1>
        <p className="admin-dashboard__description">
          Рассмотрение заявок на статус юридического лица
        </p>
      </div>
      <DashboardRequestsSection />
    </div>
  );
}
