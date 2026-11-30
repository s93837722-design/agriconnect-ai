import { useEffect, useState } from "react";
import { Award } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLang } from "../context/LanguageContext";
import { POINTS, getLevel, getPoints, getRewardHistory } from "../services/rewardService";

const fmtTime = (ms) =>
  new Date(ms).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

const EARN = [
  { key: "p8.rw.bid", points: POINTS.bid },
  { key: "p8.rw.purchase", points: POINTS.purchase },
  { key: "p8.rw.sale", points: POINTS.sale },
  { key: "p8.rw.booking", points: POINTS.booking },
  { key: "p8.rw.rental", points: POINTS.rental },
];

export default function Rewards() {
  const { user } = useAuth();
  const { t } = useLang();
  const [points, setPoints] = useState(0);
  const [history, setHistory] = useState([]);
  const load = () => {
    getPoints(user.id).then(setPoints).catch(() => {});
    getRewardHistory(user.id).then(setHistory).catch(() => {});
  };
  useEffect(() => { load(); }, [user.id]);

  useEffect(() => {
    // "storage" fires when ANOTHER tab earns points.
    const onStorage = () => {
      load();
      
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [user.id]);

  const { current, next } = getLevel(points);
  const percent = next ? Math.round(((points - current.min) / (next.min - current.min)) * 100) : 100;

  return (
    <div>
      <h1 className="dash-title">{t("p8.rw.title")}</h1>
      <p className="dash-sub">{t("p8.rw.sub")}</p>

      <div className="card panel reward-card">
        <div className="reward-top">
          <div className="crop-icon big"><Award size={32} /></div>
          <div>
            <span className="wallet-label">{t("p8.rw.points")}</span>
            <strong className="wallet-balance">{points}</strong>
          </div>
          <span className="bid-badge won reward-level">{t("p8.rw.level")}: {t(current.key)}</span>
        </div>

        <div className="progress"><div className="progress-bar" style={{ width: `${percent}%` }} /></div>
        <p className="reward-next">
          {next
            ? t("p8.rw.toNext").replace("{points}", String(next.min - points)).replace("{level}", t(next.key))
            : t("p8.rw.maxLevel")}
        </p>
      </div>

      <div className="mycrops-grid reward-grid">
        <div>
          <h3 className="mine-title">{t("p8.rw.earn")}</h3>
          <div className="mine-list">
            {EARN.map((e) => (
              <div className="card mine-item" key={e.key}>
                <strong>{t(e.key)}</strong>
                <span className="bid-badge leading">+{e.points} {t("p8.rw.pts")}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mine-title">{t("p8.rw.history")}</h3>
          {history.length === 0 ? (
            <div className="card panel">{t("p8.rw.none")}</div>
          ) : (
            <div className="mine-list">
              {history.map((h) => (
                <div className="card mine-item" key={h.id}>
                  <div>
                    <strong>{t(h.key)}</strong>
                    <span>{fmtTime(h.createdAt)}</span>
                  </div>
                  <strong className="tx-credit">{h.points > 0 ? "+" : ""}{h.points} {t("p8.rw.pts")}</strong>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}