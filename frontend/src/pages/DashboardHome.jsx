import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Sprout, Gavel, IndianRupee, Gift, ShoppingBag, Wallet, Trophy, ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLang } from "../context/LanguageContext";
import { quickActions } from "../data/demoData";
import { getCropsByFarmer } from "../services/cropService";
import { getBidsByBuyer, getBidsForFarmer } from "../services/bidService";
import { getBalance } from "../services/walletService";
import { getPoints, getLevel } from "../services/rewardService";
import { getNotifications } from "../services/notificationService";
import { renderMessage } from "../utils/message";
import { formatINR } from "../utils/format";

const money = (n) => (n < 0 ? "-" : "") + formatINR(Math.abs(n));

export default function DashboardHome() {
  const { user } = useAuth();
  const { t } = useLang();

  const [crops, setCrops] = useState([]);
  const [bids, setBids] = useState([]);
  useEffect(() => {
    if (user.role === "farmer") {
      getCropsByFarmer(user.id).then(setCrops).catch(() => {});
      getBidsForFarmer(user.id).then(setBids).catch(() => {});
    } else {
      getBidsByBuyer(user.id).then(setBids).catch(() => {});
    }
  }, [user.id, user.role]);

  const [balance, setBalance] = useState(0);
  const [points, setPoints] = useState(0);
  const [recent, setRecent] = useState([]);
  useEffect(() => {
    getBalance(user.id).then(setBalance).catch(() => {});
    getPoints(user.id).then(setPoints).catch(() => {});
    getNotifications(user.id).then((n) => setRecent(n.slice(0, 3))).catch(() => {});
  }, [user.id]);
  
  const level = getLevel(points).current;

  let stats;
  if (user.role === "farmer") {
    
    
    stats = [
      { key: "p8.ds.listings", icon: Sprout, value: crops.filter((c) => c.status === "active").length },
      { key: "p8.ds.bidsReceived", icon: Gavel, value: bids.filter((b) => b.status === "active").length },
      { key: "p8.ds.sold", icon: ShoppingBag, value: crops.filter((c) => c.status === "sold").length },
      { key: "p8.ds.balance", icon: IndianRupee, value: money(balance) },
      { key: "p8.ds.points", icon: Gift, value: points },
    ];
  } else {
    
    stats = [
      { key: "p8.ds.activeBids", icon: Gavel, value: bids.filter((b) => b.status === "active").length },
      { key: "p8.ds.won", icon: Trophy, value: bids.filter((b) => b.status === "accepted").length },
      { key: "p8.ds.balance", icon: Wallet, value: money(balance) },
      { key: "p8.ds.points", icon: Gift, value: points },
      { key: "p8.ds.level", icon: Trophy, value: t(level.key) },
    ];
  }

  const actions = quickActions[user.role] || [];
  

  return (
    <div>
      <h1 className="dash-title">{t("dash.hello")}, {user.name}</h1>
      <p className="dash-sub">{t("dash.overview")}</p>

      <div className="stat-grid">
        {stats.map((s) => {
          const Icon = s.icon;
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
          {recent.length === 0 ? (
            <p>{t("p8.nf.none")}</p>
          ) : (
            <ul className="activity-list">
              {recent.map((n) => (
                <li key={n.id}>
                  <strong>{renderMessage(t, n.key, n.params)}</strong>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}