import { Navigate, Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import { useAuth } from "../../context/AuthContext";

export default function DashboardLayout() {
  const { user } = useAuth();

  // Demo-only guard: real route protection will come with Supabase Auth.
  if (!user) return <Navigate to="/auth" replace />;

  return (
    <div className="dash-shell">
      <Sidebar />
      <div className="dash-content">
        <Outlet />
      </div>
    </div>
  );
}