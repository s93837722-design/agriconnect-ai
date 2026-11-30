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

function statusOf(bid, crop) {
  if (bid.status === "accepted") return { key: "bd.won", cls: "won" };
  if (bid.status === "rejected") return { key: "bd.lost", cls: "lost" };
  if (!crop) return { key: "bd.removed", cls: "lost" };
  const top = getHighestBid(crop.id);
  return top && top.id === bid.id
    ? { key: "bd.leading", cls: "leading" }
    : { key: "bd.outbid", cls: "outbid" };
}

export default function MyBids() {
  const { user } = useAuth();
  const { t } = useLang();
  return user.role === "farmer" ? <Received user={user} t={t} /> : <Placed user={user} t={t} />;
}

function Placed({ user, t }) {
  const bids = getBidsByBuyer(user.id);
  return (
    <div>
      <h1 className="dash-title">{t("bd.myBids")}</h1>
      <p className="dash-sub">{t("bd.myBidsSub")}</p>

      {bids.length === 0 ? (
        <div className="card panel">
          <p>{t("bd.noMyBids")}</p>
          <Link to="/marketplace" className="btn btn-green">{t("bd.browse")}</Link>
        </div>
      ) : (
        <div className="mine-list">
          {bids.map((b) => {
            const crop = getCrop(b.cropId);
            const st = statusOf(b, crop);
            return (
              <div className="card mine-item" key={b.id}>
                <div>
                  <strong>{crop ? cropName(t, crop) : "—"}</strong>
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
  const bids = getBidsForFarmer(user.id);
  return (
    <div>
      <h1 className="dash-title">{t("bd.received")}</h1>
      <p className="dash-sub">{t("bd.receivedSub")}</p>

      {bids.length === 0 ? (
        <div className="card panel">{t("bd.noReceived")}</div>
      ) : (
        <div className="mine-list">
          {bids.map((b) => {
            const crop = getCrop(b.cropId);
            const st = statusOf(b, crop);
            return (
              <div className="card mine-item" key={b.id}>
                <div>
                  <strong>{crop ? cropName(t, crop) : "—"} · {formatINR(b.amount)}</strong>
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