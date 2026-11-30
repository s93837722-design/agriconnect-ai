import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, MapPin, Tractor } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLang } from "../context/LanguageContext";
import {
  MAX_DAYS,
  formatRange,
  getBookingsForEquipment,
  getEquipmentItem,
  requestBooking,
  respondBooking,
  todayString,
} from "../services/equipmentService";
import { typeLabel } from "../data/equipmentOptions";
import { formatINR } from "../utils/format";

const STATUS_CLASS = { pending: "outbid", accepted: "won", declined: "lost" };

export default function EquipmentDetail() {
  const { id } = useParams();
  const { t } = useLang();
  const { user } = useAuth();

  const [item, setItem] = useState(() => getEquipmentItem(id));
  const [bookings, setBookings] = useState(() => getBookingsForEquipment(id));
  const [startDate, setStartDate] = useState("");
  const [days, setDays] = useState("1");
  const [message, setMessage] = useState(null); // { type: "ok" | "error", text }

  const reload = () => {
    setItem(getEquipmentItem(id));
    setBookings(getBookingsForEquipment(id));
  };

  useEffect(() => {
    // "storage" fires when ANOTHER tab changes bookings, so tabs stay in sync.
    const refresh = () => {
      setItem(getEquipmentItem(id));
      setBookings(getBookingsForEquipment(id));
    };
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, [id]);

  if (!item) {
    return (
      <section className="market-page">
        <div className="container">
          <div className="card empty-box">{t("eq.err.notFound")}</div>
          <Link to="/equipment" className="back-link"><ArrowLeft size={16} /> {t("eq.back")}</Link>
        </div>
      </section>
    );
  }

  const isOwner = user && user.id === item.ownerId;
  const total = item.pricePerDay * (Number(days) > 0 ? Number(days) : 0);
  const accepted = bookings.filter((b) => b.status === "accepted");

  const submit = (e) => {
    e.preventDefault();
    const result = requestBooking(item.id, startDate, days, user);
    if (result.ok) {
      setStartDate("");
      setDays("1");
      setMessage({ type: "ok", text: t("eq.requested") });
    } else {
      setMessage({ type: "error", text: t(`eq.err.${result.error}`) });
    }
    reload();
  };

  const respond = (bookingId, accept) => {
    const result = respondBooking(bookingId, user.id, accept);
    setMessage(result.ok ? null : { type: "error", text: t(`eq.err.${result.error}`) });
    reload();
  };

  return (
    <section className="market-page">
      <div className="container">
        <Link to="/equipment" className="back-link"><ArrowLeft size={16} /> {t("eq.back")}</Link>

        <div className="card detail-card">
          <div className="detail-head">
            <div className="crop-icon big"><Tractor size={32} /></div>
            <div>
              <h1>{typeLabel(t, item.type)}</h1>
              {item.model && <span className="crop-variety">{item.model}</span>}
            </div>
          </div>

          <div className="detail-grid">
            <div><span>{t("eq.price")}</span><strong>{formatINR(item.pricePerDay)} {t("eq.perDay")}</strong></div>
            <div><span>{t("eq.owner")}</span><strong>{item.ownerName}</strong></div>
            <div><span>{t("mk.location")}</span><strong><MapPin size={14} /> {item.location}</strong></div>
          </div>

          {item.description && (
            <>
              <h3>{t("eq.about")}</h3>
              <p className="detail-desc">{item.description}</p>
            </>
          )}
        </div>

        <div className="card detail-card bid-panel">
          {!user ? (
            <div className="bid-note">
              {t("eq.loginToBook")} <Link to="/auth" className="back-link inline">{t("bd.login")}</Link>
            </div>
          ) : isOwner ? (
            <div className="bid-note">{t("eq.ownNote")}</div>
          ) : (
            <form className="book-form" onSubmit={submit} noValidate>
              <h3>{t("eq.book")}</h3>
              <div className="book-grid">
                <div>
                  <label htmlFor="b-start">{t("eq.startDate")}</label>
                  <input
                    id="b-start"
                    type="date"
                    min={todayString()}
                    value={startDate}
                    onChange={(e) => { setStartDate(e.target.value); setMessage(null); }}
                  />
                </div>
                <div>
                  <label htmlFor="b-days">{t("eq.days")}</label>
                  <input
                    id="b-days"
                    type="number"
                    min="1"
                    max={MAX_DAYS}
                    value={days}
                    onChange={(e) => { setDays(e.target.value); setMessage(null); }}
                  />
                </div>
              </div>
              <p className="book-total">{t("eq.total")}: <strong>{formatINR(total)}</strong></p>
              <button className="btn btn-primary">{t("eq.request")}</button>
              {message && (
                <div className={message.type === "ok" ? "form-success" : "field-error"}>{message.text}</div>
              )}
            </form>
          )}

          {isOwner ? (
            <>
              <h3 className="bid-list-title">{t("eq.requests")}</h3>
              {message && message.type === "error" && <div className="field-error">{message.text}</div>}
              {bookings.length === 0 ? (
                <p className="detail-desc">{t("eq.noRequests")}</p>
              ) : (
                <div className="bid-list">
                  {bookings.map((b) => (
                    <div className="bid-line" key={b.id}>
                      <div>
                        <strong>{formatRange(b)} · {b.days} {t("eq.daysUnit")} · {formatINR(b.total)}</strong>
                        <span>{t("eq.renter")}: {b.renterName}</span>
                      </div>
                      {b.status === "pending" ? (
                        <div className="book-actions">
                          <button className="btn btn-green bid-accept" onClick={() => respond(b.id, true)}>{t("eq.accept")}</button>
                          <button className="btn btn-outline-dark bid-accept" onClick={() => respond(b.id, false)}>{t("eq.decline")}</button>
                        </div>
                      ) : (
                        <span className={`bid-badge ${STATUS_CLASS[b.status]}`}>{t(`eq.st.${b.status}`)}</span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              <h3 className="bid-list-title">{t("eq.bookedDates")}</h3>
              {accepted.length === 0 ? (
                <p className="detail-desc">{t("eq.noBooked")}</p>
              ) : (
                <div className="bid-list">
                  {accepted.map((b) => (
                    <div className="bid-line" key={b.id}>
                      <strong>{formatRange(b)}</strong>
                      <span className="bid-badge lost">{t("eq.st.accepted")}</span>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}