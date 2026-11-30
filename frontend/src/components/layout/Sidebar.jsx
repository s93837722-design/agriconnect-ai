import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Sprout, Gavel, Wallet, Gift, Bell, UserRound, LogOut, Repeat,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const farmerLinks = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/my-crops", label: "My Crops", icon: Sprout },
  { to: "/my-bids", label: "My Bids", icon: Gavel },
  { to: "/wallet", label: "Wallet", icon: Wallet },
  { to: "/rewards", label: "Rewards", icon: Gift },
  { to: "/notifications", label: "Notifications", icon: Bell },
  { to: "/profile", label: "Profile", icon: UserRound },
];

const buyerLinks = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/my-crops", label: "Purchased Crops", icon: Sprout },
  { to: "/my-bids", label: "My Bids", icon: Gavel },
  { to: "/wallet", label: "Wallet", icon: Wallet },
  { to: "/notifications", label: "Notifications", icon: Bell },
  { to: "/profile", label: "Profile", icon: UserRound },
];

export default function Sidebar() {
  const { user, loginDemo, logout } = useAuth();
  const navigate = useNavigate();
  const links = user.role === "farmer" ? farmerLinks : buyerLinks;
  const otherRole = user.role === "farmer" ? "buyer" : "farmer";

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-profile">
        <div className="avatar">{user.name.charAt(0)}</div>
        <div>
          <strong>{user.name}</strong>
          <span className="role-badge">{user.role}</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/dashboard"}
            className={({ isActive }) => `side-link ${isActive ? "active" : ""}`}
          >
            <Icon size={19} /> <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-foot">
        <button className="side-link" onClick={() => loginDemo(otherRole)}>
          <Repeat size={19} /> <span>Switch to {otherRole} demo</span>
        </button>
        <button className="side-link" onClick={handleLogout}>
          <LogOut size={19} /> <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}