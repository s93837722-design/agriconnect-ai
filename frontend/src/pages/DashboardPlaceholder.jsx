import { Construction } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function DashboardPlaceholder({ title, phase }) {
  const { user } = useAuth();

  return (
    <div>
      <h1 className="dash-title">{title}</h1>
      <p className="dash-sub">Welcome, {user.name} ({user.role} demo)</p>
      <div className="card dash-placeholder">
        <div className="icon-bubble"><Construction size={28} /></div>
        <h3>Coming in {phase}</h3>
        <p>This page is wired into the layout and routing. Its content is built in {phase}.</p>
      </div>
    </div>
  );
}