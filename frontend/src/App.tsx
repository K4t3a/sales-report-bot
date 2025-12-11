import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
  Link,
} from "react-router-dom";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import SchedulesPage from "./pages/SchedulesPage";
import LogsPage from "./pages/LogsPage";

const isAuthenticated = () => !!localStorage.getItem("authToken");

const RequireAuth = ({ children }: { children: React.ReactNode }) => {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("authUser");
    navigate("/login", { replace: true });
  };

  return (
    <div>
      <nav
        style={{
          display: "flex",
          gap: 12,
          padding: "8px 16px",
          borderBottom: "1px solid #ddd",
          marginBottom: 16,
        }}
      >
        <Link to="/admin">Отчёты</Link>
        <Link to="/admin/schedules">Расписания</Link>
        <Link to="/admin/logs">Логи</Link>

        <button
          onClick={handleLogout}
          style={{ marginLeft: "auto" }}
        >
          Выйти
        </button>
      </nav>

      {children}
    </div>
  );
};
const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Публичные страницы */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />

        {/* Админка — только с токеном */}
        <Route
          path="/admin"
          element={
            <RequireAuth>
              <AdminLayout>
                <Dashboard />
              </AdminLayout>
            </RequireAuth>
          }
        />
        <Route
          path="/admin/schedules"
          element={
            <RequireAuth>
              <AdminLayout>
                <SchedulesPage />
              </AdminLayout>
            </RequireAuth>
          }
        />
        <Route
          path="/admin/logs"
          element={
            <RequireAuth>
              <AdminLayout>
                <LogsPage />
              </AdminLayout>
            </RequireAuth>
          }
        />

        {/* всё остальное на лендинг */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
