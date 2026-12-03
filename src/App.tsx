import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import { ToastProvider } from "./components/toast/ToastContext";
import Toast from "./components/toast/Toast";

import LandingPage from "./features/landing/pages/LandingPage";
import EventListPage from "./features/voting/pages/EventListPage";
import EventsPage from "./features/voting/pages/EventsPage";
import VotePage from "./features/voting/pages/VotePage";
import ResultPage from "./features/voting/pages/ResultPage";

import BallotPage from "./features/ballot/pages/BallotPage";
import HistoryPage from "./features/history/pages/HistoryPage";

import LoginPage from "./features/login/pages/LoginPage";
import RegisterPage from "./features/login/pages/RegisterPage";

import AdminDashboard from "./features/dashboard/pages/AdminDashboard";

function RequireAuth({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem("token");
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}

function RequireAdmin({ children }: { children: React.ReactNode }) {
  const user = localStorage.getItem("user");
  const userData = user ? JSON.parse(user) : null;

  if (!userData || userData.role !== "Admin") {
    return <Navigate to="/" replace />;
  }

  return children;
}

// Belum login -> landing page. Sudah login -> beranda.
function HomeRoute() {
  return localStorage.getItem("token") ? <EventListPage /> : <LandingPage />;
}

export default function App() {
  return (
    <ToastProvider>
      <Toast />
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomeRoute />} />
            <Route path="/voting" element={<EventsPage />} />
            <Route path="/voting/:id" element={<VotePage />} />
            <Route path="/hasil/:id" element={<ResultPage />} />

            <Route
              path="/ballot/:id"
              element={
                <RequireAuth>
                  <BallotPage />
                </RequireAuth>
              }
            />

            <Route
              path="/riwayat"
              element={
                <RequireAuth>
                  <HistoryPage />
                </RequireAuth>
              }
            />

            <Route
              path="/admin"
              element={
                <RequireAuth>
                  <RequireAdmin>
                    <AdminDashboard />
                  </RequireAdmin>
                </RequireAuth>
              }
            />
          </Route>

          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}