import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./lib/auth";
import { Spinner } from "./components/ui";
import Layout from "./components/Layout";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import TicketsPage from "./pages/TicketsPage";
import TicketDetailPage from "./pages/TicketDetailPage";
import UnassignedPage from "./pages/UnassignedPage";
import UsersPage from "./pages/UsersPage";
import HospitalsPage from "./pages/HospitalsPage";
import CategoriesPage from "./pages/CategoriesPage";
import ProblemTypesPage from "./pages/ProblemTypesPage";
import SLAPage from "./pages/SLAPage";
import ReportsPage from "./pages/ReportsPage";
import AuditLogsPage from "./pages/AuditLogsPage";
import SettingsPage from "./pages/SettingsPage";
import QRCodesPage from "./pages/QRCodesPage";

export default function App() {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;

  if (!user)
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/tickets" element={<TicketsPage />} />
        <Route path="/tickets/:id" element={<TicketDetailPage />} />
        <Route path="/unassigned" element={<UnassignedPage />} />
        <Route path="/users" element={<UsersPage />} />
        <Route path="/hospitals" element={<HospitalsPage />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/problem-types" element={<ProblemTypesPage />} />
        <Route path="/sla" element={<SLAPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/audit-logs" element={<AuditLogsPage />} />
        <Route path="/qr-codes" element={<QRCodesPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Layout>
  );
}
