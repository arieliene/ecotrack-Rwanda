import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardRedirect from "./pages/DashboardRedirect";
import DashboardLayout from "./layouts/DashboardLayout";
import ResidentOverview from "./pages/resident/ResidentOverview";
import ResidentReports from "./pages/resident/ResidentReports";
import ReportFormPage from "./pages/resident/ReportFormPage";
import ResidentReportDetails from "./pages/resident/ResidentReportDetails";
import CollectorOverview from "./pages/collector/CollectorOverview";
import CollectorTasks from "./pages/collector/CollectorTasks";
import CollectorTaskDetails from "./pages/collector/CollectorTaskDetails";
import AdminReports from "./pages/admin/AdminReports";
import AdminReportDetails from "./pages/admin/AdminReportDetails";
import AdminZones from "./pages/admin/AdminZones";
import AdminCollectors from "./pages/admin/AdminCollectors";
import AssignCollection from "./pages/admin/AssignCollection";
import { PageLoader } from "./components/ui";

const AdminOverview = lazy(() => import("./pages/admin/AdminOverview"));

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" richColors closeButton />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardRedirect />
              </ProtectedRoute>
            }
          />
          <Route
            path="/resident"
            element={
              <ProtectedRoute roles={["resident"]}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<ResidentOverview />} />
            <Route path="reports" element={<ResidentReports />} />
            <Route path="reports/new" element={<ReportFormPage />} />
            <Route path="reports/:id" element={<ResidentReportDetails />} />
            <Route path="reports/:id/edit" element={<ReportFormPage />} />
          </Route>
          <Route
            path="/collector"
            element={
              <ProtectedRoute roles={["collector"]}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<CollectorOverview />} />
            <Route path="tasks" element={<CollectorTasks />} />
            <Route path="tasks/:id" element={<CollectorTaskDetails />} />
          </Route>
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={["admin"]}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Suspense fallback={<PageLoader label="Loading operations dashboard…" />}><AdminOverview /></Suspense>} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="reports/:id" element={<AdminReportDetails />} />
            <Route path="zones" element={<AdminZones />} />
            <Route path="collectors" element={<AdminCollectors />} />
            <Route path="assign" element={<AssignCollection />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
