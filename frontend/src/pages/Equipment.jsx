import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLang } from "../context/LanguageContext";
import { getEquipment, getOrders } from "../services/equipmentService";
import EquipmentCard from "../components/common/EquipmentCard";
import { formatINR } from "../utils/format";

export default function Equipment() {
  const { user } = useAuth();
  const { t } = useLang();
  const [tab, setTab] = useState("browse");
  const active = tab === "orders" && !user ? "browse" : tab;

  return (
    <section className="market-page">
      <div className="container">
        <h1>{t("eq.title")}</h1>
        <p className="market-sub">{t("eq.sub")}</p>

        <div className="eq-tabs">
          <button className={`eq-tab ${active === "browse" ? "active" : ""}`} onClick={() => setTab("browse")}>
            {t("eq.tabBrowse")}
          </button>
          {user && (
            <button className={`eq-tab ${active === "orders" ? "active" : ""}`} onClick={() => setTab("orders")}>
              My orders
            </button>
          )}
        </div>

        {active === "browse" && <Browse t={t} />}
        {active === "orders" && <Orders user={user} />}
      </div>
    </section>
  );
}

function Browse({ t }) {
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("newest");

  useEffect(() => { getEquipment().then(setItems).catch(() => {}); }, []);

  const categories = useMemo(() => [...new Set(items.map((i) => i.category))], [items]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = items;
    if (category) list = list.filter((i) => i.category === category);
    if (q) list = list.filter((i) => [i.name, i.category, i.sponsor, i.description].join(" ").toLowerCase().includes(q));
    if (sort === "low") list = [...list].sort((a, b) => a.finalPrice - b.finalPrice);
    else if (sort === "high") list = [...list].sort((a, b) => b.finalPrice - a.finalPrice);
    return list;
  }, [items, query, category, sort]);

  const reset = () => {
    setQuery("");
    setCategory("");
    setSort("newest");
  };

  return (
    <>
      <div className="market-filters card">
        <div className="search-box">
          <Search size={18} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("eq.search")} />
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category">
          <option value="">All categories</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label={t("mk.sortLabel")}>
          <option value="newest">{t("mk.newest")}</option>
          <option value="low">{t("mk.priceLow")}</option>
          <option value="high">{t("mk.priceHigh")}</option>
        </select>
        <button className="btn btn-outline-dark" onClick={reset}>{t("mk.reset")}</button>
      </div>

      <p className="result-count">{results.length} {t("mk.found")}</p>

      {results.length === 0 ? (
        <div className="card empty-box">{t("eq.none")}</div>
      ) : (
        <div className="crop-grid">
          {results.map((i) => <EquipmentCard key={i.id} item={i} />)}
        </div>
      )}
    </>
  );
}

function Orders({ user }) {
  const [orders, setOrders] = useState(null);
  useEffect(() => { getOrders(user.id).then(setOrders).catch(() => setOrders([])); }, [user.id]);

  if (orders === null) return null;
  if (orders.length === 0) return <div className="card panel"><p>No orders yet.</p></div>;

  return (
    <div className="mine-list">
      {orders.map((o) => (
        <div className="card mine-item" key={o.id}>
          <div>
            <strong>{o.name}</strong>
            <span>{o.quantity} x {formatINR(o.unitPrice)}</span>
            <span>Total: {formatINR(o.total)}</span>
          </div>
          <span className="bid-badge outbid">{o.status}</span>
        </div>
      ))}
    </div>
  );
}
