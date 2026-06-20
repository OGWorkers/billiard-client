import DashboardSubscriptionsSection from "@/components/admin/dashbord/DashboardSubscriptionsSection";
import "@/styles/admin/AdminDashboard.css";

export default function AdminSubscriptionsPage() {
  return (
    <div className="admin-dashboard">
      <div className="admin-dashboard__heading">
        <h1 className="admin-dashboard__title">Подписки</h1>
        <p className="admin-dashboard__description">
          Рассмотрение заявок на оформление подписки организатора
        </p>
      </div>
      <DashboardSubscriptionsSection />
    </div>
  );
}
