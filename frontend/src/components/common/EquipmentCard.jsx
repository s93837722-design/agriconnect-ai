import { Link } from "react-router-dom";
import { Tractor, Package, Tag } from "lucide-react";
import { useLang } from "../../context/LanguageContext";
import { formatINR } from "../../utils/format";

export default function EquipmentCard({ item }) {
  const { t } = useLang();

  return (
    <div className="card crop-card">
      <div className="crop-top">
        <div className="crop-icon"><Tractor size={24} /></div>
        <div>
          <h3>{item.name}</h3>
          <span className="crop-variety">{item.category}</span>
        </div>
      </div>

      <div className="crop-price">
        {formatINR(item.finalPrice)}{" "}
        {item.discountPercent > 0 && <small><s>{formatINR(item.price)}</s> -{item.discountPercent}%</small>}
      </div>

      <ul className="crop-meta">
        <li><Package size={14} /> {item.stock > 0 ? `${item.stock} in stock` : "Out of stock"}</li>
        {item.sponsor && <li><Tag size={14} /> {item.sponsor}</li>}
      </ul>

      <Link to={`/equipment/${item.id}`} className="btn btn-green crop-btn">{t("mk.view")}</Link>
    </div>
  );
}
