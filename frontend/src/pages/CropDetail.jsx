import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, MapPin, Clock, Sprout } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLang } from "../context/LanguageContext";
import { getCrop } from "../services/cropService";
import { acceptBid, getBidsForCrop, getMinBid, placeBid } from "../services/bidService";
import { formatINR, timeLeft } from "../utils/format";

export default function CropDetail() {
  const { id } = useParams();
  const { t } = useLang();
  const { user } = useAuth();

  const [crop, setCrop] = useState(undefined);
  const [bids, setBids] = useState([]);
  const [, setTick] = useState(0);
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState(null); // { type: "ok" | "error", text }

  useEffect(() => {
    const refresh = () => {
      getCrop(id).then(setCrop).catch(() => {});
      getBidsForCrop(id).then(setBids).catch(() => {});
    };
    refresh();
    // "storage" fires when ANOTHER tab changes bids or crops, so two tabs
    // update each other live. The timer keeps "time left" fresh.
    window.addEventListener("storage", refresh);
    const timer = setInterval(() => setTick((n) => n + 1), 30000);
    return () => {
      window.removeEventListener("storage", refresh);
      clearInterval(timer);
    };
  }, [id]);

  if (crop === undefined) return null;

  if (!crop) {
    return (
      <section className="market-page">
        <div className="container">
          <div className="card empty-box">{t("mk.notFound")}</div>
          <Link to="/marketplace" className="back-link"><ArrowLeft size={16} /> {t("mk.back")}</Link>
        </div>
      </section>
    );
  }

  const key = `crop.${crop.crop}`;
  const name = t(key) === key ? crop.crop : t(key);
  const left = timeLeft(crop.endsAt);
  const sold = crop.status === "sold";
  const top = bids[0] || null;
  const minBid = getMinBid(crop, bids);
  const isOwner = user && user.role === "farmer" && user.id === crop.farmerId;

  const submitBid = async (e) => {
    e.preventDefault();
    const result = await placeBid(crop.id, amount);
    if (result.ok) {
      setAmount("");
      setMessage({ type: "ok", text: t("bd.placed") });
    } else {
      setMessage({ type: "error", text: result.message || t(`bd.err.${result.error}`) });
    }
    getCrop(id).then(setCrop).catch(() => {});
    getBidsForCrop(id).then(setBids).catch(() => {});
  };

  const accept = async (bidId) => {
    if (!window.confirm(t("bd.acceptConfirm"))) return;
    try { await acceptBid(bidId); } catch (err) { window.alert(err.message); }
    getCrop(id).then(setCrop).catch(() => {});
    getBidsForCrop(id).then(setBids).catch(() => {});
  };

  const fmtTime = (ms) =>
    new Date(ms).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

  return (
    <section className="market-page">
      <div className="container">
        <Link to="/marketplace" className="back-link"><ArrowLeft size={16} /> {t("mk.back")}</Link>

        <div className="card detail-card">
          <div className="detail-head">
            <div className="crop-icon big"><Sprout size={32} /></div>
            <div>
              <h1>{name}</h1>
              {crop.variety && <span className="crop-variety">{crop.variety}</span>}
            </div>
            {sold && <span className="bid-badge won sold-tag">{t("bd.sold")}</span>}
          </div>

          <div className="detail-grid">
            <div><span>{t("mk.base")}</span><strong>{formatINR(crop.basePrice)} {t("mk.perQuintal")}</strong></div>
            <div><span>{t("mk.qty")}</span><strong>{crop.quantity} {t("mk.quintals")}</strong></div>
            <div><span>{t("mk.seller")}</span><strong>{crop.farmerName}</strong></div>
            <div><span>{t("mk.location")}</span><strong><MapPin size={14} /> {crop.location}</strong></div>
            <div>
              <span>{t("mk.left")}</span>
              <strong className={left.ended ? "ended" : ""}>
                <Clock size={14} />{" "}
                {left.ended ? t("mk.ended") : `${left.days}${t("mk.d")} ${left.hours}${t("mk.h")}`}
              </strong>
            </div>
          </div>

          {crop.description && (
            <>
              <h3>{t("mk.about")}</h3>
              <p className="detail-desc">{crop.description}</p>
            </>
          )}
        </div>

        <div className="card detail-card bid-panel">
          <div className="bid-highest">
            <span>{t("bd.highest")}</span>
            <strong>{top ? formatINR(top.amount) : "—"}</strong>
            <small>{bids.length} {t("bd.bidsCount")}</small>
          </div>

          {sold ? (
            <div className="sold-box">
              {t("bd.sold")} · {t("bd.soldTo")} {crop.soldTo} · {formatINR(crop.soldPrice)} {t("mk.perQuintal")}
            </div>
          ) : !user ? (
            <div className="bid-note">
              {t("bd.loginToBid")} <Link to="/auth" className="back-link inline">{t("bd.login")}</Link>
            </div>
          ) : user.role === "buyer" ? (
            <form className="bid-form" onSubmit={submitBid} noValidate>
              <label htmlFor="bid-amount">{t("bd.yourBid")}</label>
              <p className="bid-min">{t("bd.minBid")}: {formatINR(minBid)}</p>
              <div className="bid-row-input">
                <input
                  id="bid-amount"
                  type="number"
                  min="0"
                  value={amount}
                  onChange={(e) => { setAmount(e.target.value); setMessage(null); }}
                  placeholder={String(minBid)}
                  disabled={left.ended}
                />
                <button className="btn btn-primary" disabled={left.ended}>{t("bd.place")}</button>
              </div>
              {message && (
                <div className={message.type === "ok" ? "form-success" : "field-error"}>{message.text}</div>
              )}
              {left.ended && <div className="field-error">{t("bd.err.ended")}</div>}
            </form>
          ) : (
            !isOwner && <div className="bid-note">{t("bd.farmerNote")}</div>
          )}

          <h3 className="bid-list-title">{t("bd.allBids")}</h3>
          {bids.length === 0 ? (
            <p className="detail-desc">{t("bd.noBids")}</p>
          ) : (
            <div className="bid-list">
              {bids.map((b, i) => (
                <div className={`bid-line ${i === 0 ? "top" : ""}`} key={b.id}>
                  <div>
                    <strong>{formatINR(b.amount)}</strong>
                    <span>{b.buyerName} · {fmtTime(b.createdAt)}</span>
                  </div>
                  {isOwner && !sold && (
                    <button className="btn btn-green bid-accept" onClick={() => accept(b.id)}>
                      {t("bd.accept")}
                    </button>
                  )}
                  {b.status === "accepted" && <span className="bid-badge won">{t("bd.won")}</span>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}