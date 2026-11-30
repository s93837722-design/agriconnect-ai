import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MapPin, Clock, Sprout, Gavel } from "lucide-react";
import { useLang } from "../../context/LanguageContext";
import { getHighestBid } from "../../services/bidService";
import { formatINR, timeLeft } from "../../utils/format";

export default function CropCard({ crop }) {
  const { t } = useLang();
  const name = t(`crop.${crop.crop}`) === `crop.${crop.crop}` ? crop.crop : t(`crop.${crop.crop}`);
  const left = timeLeft(crop.endsAt);
  const [top, setTop] = useState(null);
  useEffect(() => { getHighestBid(crop.id).then(setTop).catch(() => {}); }, [crop.id]);

  return (
    <div className="card crop-card">
      <div className="crop-top">
        <div className="crop-icon"><Sprout size={24} /></div>
        <div>
          <h3>{name}</h3>
          {crop.variety && <span className="crop-variety">{crop.variety}</span>}
        </div>
      </div>

      <div className="crop-price">
        {formatINR(crop.basePrice)} <small>{t("mk.perQuintal")}</small>
      </div>

      <ul className="crop-meta">
        <li>{crop.quantity} {t("mk.quintals")}</li>
        <li><MapPin size={14} /> {crop.location}</li>
        <li>{t("mk.by")} {crop.farmerName}</li>
        <li className={left.ended ? "ended" : ""}>
          <Clock size={14} />{" "}
          {left.ended ? t("mk.ended") : `${left.days}${t("mk.d")} ${left.hours}${t("mk.h")} ${t("mk.left")}`}
        </li>
        <li className="top-bid">
          <Gavel size={14} />{" "}
          {top ? `${t("bd.highest")}: ${formatINR(top.amount)}` : t("bd.noBids")}
        </li>
      </ul>

      <Link to={`/marketplace/${crop.id}`} className="btn btn-green crop-btn">{t("mk.view")}</Link>
    </div>
  );
}