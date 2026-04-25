import BaseStatisticSection from "@/components/admin/dashbord/BaseStatisticSection";
import DashboardRequestsSection from "@/components/admin/dashbord/DashboardRequestsSection";
import "@/styles/admin/AdminDashboard.css";

export default function AdminDashboardPage() {
  return (
    <div className="admin-dashboard">
      <div className="admin-dashboard__heading">
        <h1 className="admin-dashboard__title">Дашборд</h1>
        <p className="admin-dashboard__description">
          Общая статистика и активность платформы
        </p>
      </div>
      <div className="admin-dashboard__body">
        <BaseStatisticSection />
        <DashboardRequestsSection />
      </div>
    </div>
  );
}
