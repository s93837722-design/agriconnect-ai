import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Sprout, Gavel, Wallet, Gift, Bell, UserRound, LogOut, Repeat,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useLang } from "../../context/LanguageContext";
import { unreadCount } from "../../services/notificationService";

const farmerLinks = [
  { to: "/dashboard", key: "side.dashboard", icon: LayoutDashboard },
  { to: "/my-crops", key: "side.myCrops", icon: Sprout },
  { to: "/my-bids", key: "side.myBids", icon: Gavel },
  { to: "/wallet", key: "side.wallet", icon: Wallet },
  { to: "/rewards", key: "side.rewards", icon: Gift },
  { to: "/notifications", key: "side.notifications", icon: Bell },
  { to: "/profile", key: "side.profile", icon: UserRound },
];

const buyerLinks = [
  { to: "/dashboard", key: "side.dashboard", icon: LayoutDashboard },
  { to: "/my-crops", key: "side.purchased", icon: Sprout },
  { to: "/my-bids", key: "side.myBids", icon: Gavel },
  { to: "/wallet", key: "side.wallet", icon: Wallet },
  { to: "/rewards", key: "side.rewards", icon: Gift },
  { to: "/notifications", key: "side.notifications", icon: Bell },
  { to: "/profile", key: "side.profile", icon: UserRound },
];

export default function Sidebar() {
  const { user, loginDemo, logout } = useAuth();
  const { t } = useLang();
  const navigate = useNavigate();
  const links = user.role === "farmer" ? farmerLinks : buyerLinks;
  const otherRole = user.role === "farmer" ? "buyer" : "farmer";
  const [unread, setUnread] = useState(() => unreadCount(user.id));

  useEffect(() => {
    const refresh = () => setUnread(unreadCount(user.id));
    refresh();
    // "storage" fires when another tab changes data; the timer covers this tab.
    window.addEventListener("storage", refresh);
    const timer = setInterval(refresh, 1500);
    return () => {
      window.removeEventListener("storage", refresh);
      clearInterval(timer);
    };
  }, [user.id]);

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
          <span className="role-badge">{t(`role.${user.role}`)}</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {links.map(({ to, key, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/dashboard"}
            className={({ isActive }) => `side-link ${isActive ? "active" : ""}`}
          >
            <Icon size={19} /> <span>{t(key)}</span>
            {to === "/notifications" && unread > 0 && (
              <span className="side-badge">{unread > 99 ? "99+" : unread}</span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-foot">
        <button className="side-link" onClick={() => loginDemo(otherRole)}>
          <Repeat size={19} />
          <span>{t(otherRole === "buyer" ? "side.switchBuyer" : "side.switchFarmer")}</span>
        </button>
        <button className="side-link" onClick={handleLogout}>
          <LogOut size={19} /> <span>{t("side.logout")}</span>
        </button>
      </div>
    </aside>
  );
}