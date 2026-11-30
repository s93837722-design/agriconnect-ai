import { Link } from "react-router-dom";
import { MapPin, Tractor, User } from "lucide-react";
import { useLang } from "../../context/LanguageContext";
import { typeLabel } from "../../data/equipmentOptions";
import { formatINR } from "../../utils/format";

export default function EquipmentCard({ item }) {
  const { t } = useLang();

  return (
    <div className="card crop-card">
      <div className="crop-top">
        <div className="crop-icon"><Tractor size={24} /></div>
        <div>
          <h3>{typeLabel(t, item.type)}</h3>
          {item.model && <span className="crop-variety">{item.model}</span>}
        </div>
      </div>

      <div className="crop-price">
        {formatINR(item.pricePerDay)} <small>{t("eq.perDay")}</small>
      </div>

      <ul className="crop-meta">
        <li><MapPin size={14} /> {item.location}</li>
        <li><User size={14} /> {t("eq.owner")}: {item.ownerName}</li>
        <li className="top-bid">{t("eq.available")}</li>
      </ul>

      <Link to={`/equipment/${item.id}`} className="btn btn-green crop-btn">{t("mk.view")}</Link>
    </div>
  );
}