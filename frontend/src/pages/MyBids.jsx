import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLang } from "../context/LanguageContext";
import { getBidsByBuyer, getBidsForFarmer, getHighestBid } from "../services/bidService";
import { getCrop } from "../services/cropService";
import { formatINR } from "../utils/format";

function cropName(t, crop) {
  const key = `crop.${crop.crop}`;
  return t(key) === key ? crop.crop : t(key);
}

function statusOf(bid, crop, top) {
  if (bid.status === "accepted") return { key: "bd.won", cls: "won" };
  if (bid.status === "rejected") return { key: "bd.lost", cls: "lost" };
  if (!crop) return { key: "bd.removed", cls: "lost" };
  return top && top.id === bid.id
    ? { key: "bd.leading", cls: "leading" }
    : { key: "bd.outbid", cls: "outbid" };
}

// Loads bids, then the crop and top bid for each crop. Returns null while loading.
function useRows(load, userId) {
  const [rows, setRows] = useState(null);
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const bids = await load();
        const ids = [...new Set(bids.map((b) => b.cropId))];
        const entries = await Promise.all(
          ids.map(async (id) => [id, { crop: await getCrop(id), top: await getHighestBid(id) }])
        );
        const info = Object.fromEntries(entries);
        if (alive) setRows(bids.map((b) => ({ bid: b, crop: info[b.cropId].crop, top: info[b.cropId].top })));
      } catch (err) {
        if (alive) setRows([]);
      }
    })();
    return () => { alive = false; };
  }, [userId]);
  return rows;
}

export default function MyBids() {
  const { user } = useAuth();
  const { t } = useLang();
  return user.role === "farmer" ? <Received user={user} t={t} /> : <Placed user={user} t={t} />;
}

function Placed({ user, t }) {
  const rows = useRows(() => getBidsByBuyer(user.id), user.id);
  if (rows === null) return null;
  return (
    <div>
      <h1 className="dash-title">{t("bd.myBids")}</h1>
      <p className="dash-sub">{t("bd.myBidsSub")}</p>

      {rows.length === 0 ? (
        <div className="card panel">
          <p>{t("bd.noMyBids")}</p>
          <Link to="/marketplace" className="btn btn-green">{t("bd.browse")}</Link>
        </div>
      ) : (
        <div className="mine-list">
          {rows.map(({ bid: b, crop, top }) => {
            const st = statusOf(b, crop, top);
            return (
              <div className="card mine-item" key={b.id}>
                <div>
                  <strong>{crop ? cropName(t, crop) : "\u2014"}</strong>
                  <span>{formatINR(b.amount)} {crop ? t("mk.perQuintal") : ""}</span>
                  {crop && <Link to={`/marketplace/${crop.id}`} className="back-link inline">{t("mk.view")}</Link>}
                </div>
                <span className={`bid-badge ${st.cls}`}>{t(st.key)}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Received({ user, t }) {
  const rows = useRows(() => getBidsForFarmer(user.id), user.id);
  if (rows === null) return null;
  return (
    <div>
      <h1 className="dash-title">{t("bd.received")}</h1>
      <p className="dash-sub">{t("bd.receivedSub")}</p>

      {rows.length === 0 ? (
        <div className="card panel">{t("bd.noReceived")}</div>
      ) : (
        <div className="mine-list">
          {rows.map(({ bid: b, crop, top }) => {
            const st = statusOf(b, crop, top);
            return (
              <div className="card mine-item" key={b.id}>
                <div>
                  <strong>{crop ? cropName(t, crop) : "\u2014"} {"\u00b7"} {formatINR(b.amount)}</strong>
                  <span>{t("bd.bidder")}: {b.buyerName}</span>
                  {crop && <Link to={`/marketplace/${crop.id}`} className="back-link inline">{t("mk.view")}</Link>}
                </div>
                <span className={`bid-badge ${st.cls}`}>{t(st.key)}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
