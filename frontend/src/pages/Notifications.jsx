import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bell } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLang } from "../context/LanguageContext";
import { getNotifications, markAllRead } from "../services/notificationService";
import { renderMessage } from "../utils/message";

const fmtTime = (ms) =>
  new Date(ms).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export default function Notifications() {
  const { user } = useAuth();
  const { t } = useLang();
  const [items, setItems] = useState([]);
  const load = () => getNotifications(user.id).then(setItems).catch(() => {});
  useEffect(() => { load(); }, [user.id]);

  useEffect(() => {
    // "storage" fires when ANOTHER tab adds a notification.
    const onStorage = () => load();
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [user.id]);

  const unread = items.filter((n) => !n.read).length;

  const readAll = async () => {
    await markAllRead(user.id);
    await load();
  };

  return (
    <div>
      <h1 className="dash-title">{t("p8.nf.title")}</h1>
      <p className="dash-sub">{t("p8.nf.sub")}</p>

      {unread > 0 && (
        <button className="btn btn-outline-dark notif-readall" onClick={readAll}>
          {t("p8.nf.markRead")} ({unread})
        </button>
      )}

      {items.length === 0 ? (
        <div className="card panel">{t("p8.nf.none")}</div>
      ) : (
        <div className="mine-list">
          {items.map((n) => (
            <div className={`card mine-item notif-item ${n.read ? "" : "unread"}`} key={n.id}>
              <div className="notif-icon"><Bell size={18} /></div>
              <div className="notif-body">
                <strong>{renderMessage(t, n.key, n.params)}</strong>
                <span>{fmtTime(n.createdAt)}</span>
                {n.link && <Link to={n.link} className="back-link inline">{t("p8.nf.open")}</Link>}
              </div>
              {!n.read && <span className="bid-badge outbid">{t("p8.nf.new")}</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}