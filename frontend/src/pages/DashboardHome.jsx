import { Link } from "react-router-dom";
import { Sprout, Gavel, IndianRupee, Gift, ShoppingBag, Wallet, Trophy, ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLang } from "../context/LanguageContext";
import { dashboardStats, quickActions, demoNotifications } from "../data/demoData";

const icons = {
  sprout: Sprout,
  gavel: Gavel,
  rupee: IndianRupee,
  gift: Gift,
  bag: ShoppingBag,
  wallet: Wallet,
  trophy: Trophy,
};

export default function DashboardHome() {
  const { user } = useAuth();
  const { t } = useLang();
  const stats = dashboardStats[user.role] || [];
  const actions = quickActions[user.role] || [];
  const recent = demoNotifications.filter((n) => n.role === user.role).slice(0, 3);

  return (
    <div>
      <h1 className="dash-title">{t("dash.hello")}, {user.name}</h1>
      <p className="dash-sub">
        {t("dash.overview")} <span className="sample-badge">{t("common.sample")}</span>
      </p>

      <div className="stat-grid">
        {stats.map((s) => {
          const Icon = icons[s.icon];
          return (
            <div className="card stat-card" key={s.key}>
              <div className="stat-icon"><Icon size={22} /></div>
              <div>
                <div className="stat-value">{s.value}</div>
                <div className="stat-label">{t(s.key)}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="dash-two-col">
        <div className="card panel">
          <h3>{t("dash.quick")}</h3>
          <div className="quick-list">
            {actions.map((a) => (
              <Link key={a.key} to={a.to} className="quick-link">
                {t(a.key)} <ArrowRight size={16} />
              </Link>
            ))}
          </div>
        </div>

        <div className="card panel">
          <div className="panel-head">
            <h3>{t("dash.recent")}</h3>
            <Link to="/notifications" className="text-link">{t("common.viewAll")}</Link>
          </div>
          <ul className="activity-list">
            {recent.map((n) => (
              <li key={n.id}>
                <strong>{t(n.titleKey)}</strong>
                <span>{t(n.timeKey)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}