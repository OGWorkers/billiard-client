import DashboardClubApplicationsSection from "@/components/admin/dashbord/DashboardClubApplicationsSection";
import "@/styles/admin/AdminDashboard.css";

export default function AdminClubsPage() {
  return (
    <div className="admin-dashboard">
      <div className="admin-dashboard__heading">
        <h1 className="admin-dashboard__title">Клубы</h1>
        <p className="admin-dashboard__description">
          Заявки на создание клуба от пользователей с активной подпиской
        </p>
      </div>
      <DashboardClubApplicationsSection />
    </div>
  );
}
