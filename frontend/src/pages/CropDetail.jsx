import { Link, useParams } from "react-router-dom";
import { ArrowLeft, MapPin, Clock, Sprout } from "lucide-react";
import { useLang } from "../context/LanguageContext";
import { getCrop } from "../services/cropService";
import { formatINR, timeLeft } from "../utils/format";

export default function CropDetail() {
  const { id } = useParams();
  const { t } = useLang();
  const crop = getCrop(id);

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

          <div className="bid-soon">{t("mk.bidSoon")}</div>
        </div>
      </div>
    </section>
  );
}