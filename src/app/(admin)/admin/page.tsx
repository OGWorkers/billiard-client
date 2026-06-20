import BaseStatisticSection from "@/components/admin/dashbord/BaseStatisticSection";
import DashboardSubscriptionsSection from "@/components/admin/dashbord/DashboardSubscriptionsSection";
import DashboardClubApplicationsSection from "@/components/admin/dashbord/DashboardClubApplicationsSection";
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
        <DashboardSubscriptionsSection limit={5} compact />
        <DashboardClubApplicationsSection limit={5} compact />
      </div>
    </div>
  );
}
