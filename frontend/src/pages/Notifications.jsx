import { useState } from "react";
import { BellRing, CheckCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLang } from "../context/LanguageContext";
import { demoNotifications } from "../data/demoData";

export default function Notifications() {
  const { user } = useAuth();
  const { t } = useLang();
  const [items, setItems] = useState(() =>
    demoNotifications.filter((n) => n.role === user.role)
  );

  const markRead = (id) =>
    setItems((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)));
  const markAll = () => setItems((list) => list.map((n) => ({ ...n, read: true })));
  const unread = items.filter((n) => !n.read).length;

  return (
    <div>
      <h1 className="dash-title">{t("side.notifications")}</h1>
      <p className="dash-sub">
        {t("notif.sub")} <span className="sample-badge">{t("common.sample")}</span>
      </p>

      <div className="notif-toolbar">
        <button className="btn btn-outline-dark" onClick={markAll} disabled={unread === 0}>
          <CheckCheck size={17} /> {t("notif.markAll")}
        </button>
      </div>

      {items.length === 0 ? (
        <div className="card panel">{t("notif.empty")}</div>
      ) : (
        <div className="notif-list">
          {items.map((n) => (
            <button
              key={n.id}
              className={`card notif-item ${n.read ? "" : "unread"}`}
              onClick={() => markRead(n.id)}
            >
              <div className="notif-icon"><BellRing size={20} /></div>
              <div className="notif-text">
                <strong>
                  {t(n.titleKey)} {!n.read && <span className="new-badge">{t("notif.new")}</span>}
                </strong>
                <p>{t(n.bodyKey)}</p>
                <small>{t(n.timeKey)}</small>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}