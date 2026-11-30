import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Tractor } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLang } from "../context/LanguageContext";
import { checkCode, getEquipmentItem, placeOrder } from "../services/equipmentService";
import { formatINR } from "../utils/format";

export default function EquipmentDetail() {
  const { id } = useParams();
  const { t } = useLang();
  const { user } = useAuth();

  const [item, setItem] = useState(undefined);
  const [quantity, setQuantity] = useState("1");
  const [code, setCode] = useState("");
  const [percent, setPercent] = useState(0);
  const [message, setMessage] = useState(null); // { type: "ok" | "error", text }

  const load = () => getEquipmentItem(id).then(setItem).catch(() => setItem(null));
  useEffect(() => { load(); }, [id]);

  if (item === undefined) return null;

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

  const qty = Number(quantity) > 0 ? Number(quantity) : 0;
  const unit = Math.round(item.finalPrice * (1 - percent / 100) * 100) / 100;
  const total = Math.round(unit * qty * 100) / 100;

  const apply = async () => {
    try {
      setPercent(await checkCode(code.trim()));
      setMessage({ type: "ok", text: "Discount code applied." });
    } catch (err) {
      setPercent(0);
      setMessage({ type: "error", text: err.message });
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    const result = await placeOrder(item.id, quantity, percent > 0 ? code : "");
    if (result.ok) {
      setQuantity("1");
      setCode("");
      setPercent(0);
      setMessage({ type: "ok", text: "Order placed. You pay on delivery." });
      await load();
    } else {
      setMessage({ type: "error", text: result.message });
    }
  };

  return (
    <section className="market-page">
      <div className="container">
        <Link to="/equipment" className="back-link"><ArrowLeft size={16} /> {t("eq.back")}</Link>

        <div className="card detail-card">
          <div className="detail-head">
            <div className="crop-icon big"><Tractor size={32} /></div>
            <div>
              <h1>{item.name}</h1>
              <span className="crop-variety">{item.category}</span>
            </div>
          </div>

          <div className="detail-grid">
            <div>
              <span>Price</span>
              <strong>
                {formatINR(item.finalPrice)}{" "}
                {item.discountPercent > 0 && <small><s>{formatINR(item.price)}</s> -{item.discountPercent}%</small>}
              </strong>
            </div>
            <div><span>Stock</span><strong>{item.stock}</strong></div>
            {item.sponsor && <div><span>Sponsor</span><strong>{item.sponsor}</strong></div>}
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
          ) : (
            <form className="book-form" onSubmit={submit} noValidate>
              <h3>Order</h3>
              <div className="book-grid">
                <div>
                  <label htmlFor="o-qty">Quantity</label>
                  <input
                    id="o-qty"
                    type="number"
                    min="1"
                    max={item.stock}
                    value={quantity}
                    onChange={(e) => { setQuantity(e.target.value); setMessage(null); }}
                  />
                </div>
                <div>
                  <label htmlFor="o-code">Discount code (optional)</label>
                  <input
                    id="o-code"
                    value={code}
                    onChange={(e) => { setCode(e.target.value); setPercent(0); setMessage(null); }}
                  />
                </div>
              </div>
              {code.trim() && percent === 0 && (
                <button type="button" className="btn btn-outline-dark" onClick={apply}>Apply code</button>
              )}
              <p className="book-total">
                {t("eq.total")}: <strong>{formatINR(total)}</strong>
                {percent > 0 && <small> (code -{percent}%)</small>}
              </p>
              <button className="btn btn-primary" disabled={item.stock < 1}>Place order</button>
              {message && (
                <div className={message.type === "ok" ? "form-success" : "field-error"}>{message.text}</div>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
