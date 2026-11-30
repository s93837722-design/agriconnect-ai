import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Trash2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLang } from "../context/LanguageContext";
import {
  addEquipment,
  deleteEquipment,
  formatRange,
  getBookingsByRenter,
  getBookingsForEquipment,
  getEquipment,
  getEquipmentByOwner,
  getEquipmentItem,
} from "../services/equipmentService";
import { equipmentOptions, typeLabel } from "../data/equipmentOptions";
import EquipmentCard from "../components/common/EquipmentCard";
import { formatINR } from "../utils/format";

const STATUS_CLASS = { pending: "outbid", accepted: "won", declined: "lost" };

export default function Equipment() {
  const { user } = useAuth();
  const { t } = useLang();
  const [tab, setTab] = useState("browse");

  const isFarmer = user?.role === "farmer";
  let active = tab;
  if (tab === "mine" && !isFarmer) active = "browse";
  if (tab === "bookings" && !user) active = "browse";

  return (
    <section className="market-page">
      <div className="container">
        <h1>{t("eq.title")}</h1>
        <p className="market-sub">{t("eq.sub")}</p>

        <div className="eq-tabs">
          <button className={`eq-tab ${active === "browse" ? "active" : ""}`} onClick={() => setTab("browse")}>
            {t("eq.tabBrowse")}
          </button>
          {isFarmer && (
            <button className={`eq-tab ${active === "mine" ? "active" : ""}`} onClick={() => setTab("mine")}>
              {t("eq.tabMine")}
            </button>
          )}
          {user && (
            <button className={`eq-tab ${active === "bookings" ? "active" : ""}`} onClick={() => setTab("bookings")}>
              {t("eq.tabBookings")}
            </button>
          )}
        </div>

        {active === "browse" && <Browse t={t} />}
        {active === "mine" && <Mine user={user} t={t} />}
        {active === "bookings" && <MyBookings user={user} t={t} />}
      </div>
    </section>
  );
}

function Browse({ t }) {
  const [items] = useState(() => getEquipment());
  const [query, setQuery] = useState("");
  const [type, setType] = useState("");
  const [sort, setSort] = useState("newest");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = items;
    if (type) list = list.filter((i) => i.type === type);
    if (q) {
      list = list.filter((i) =>
        [i.type, typeLabel(t, i.type), i.model, i.ownerName, i.location].join(" ").toLowerCase().includes(q)
      );
    }
    if (sort === "low") list = [...list].sort((a, b) => a.pricePerDay - b.pricePerDay);
    else if (sort === "high") list = [...list].sort((a, b) => b.pricePerDay - a.pricePerDay);
    else list = [...list].sort((a, b) => b.createdAt - a.createdAt);
    return list;
  }, [items, query, type, sort, t]);

  const reset = () => {
    setQuery("");
    setType("");
    setSort("newest");
  };

  return (
    <>
      <div className="market-filters card">
        <div className="search-box">
          <Search size={18} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("eq.search")} />
        </div>
        <select value={type} onChange={(e) => setType(e.target.value)} aria-label={t("eq.type")}>
          <option value="">{t("eq.allTypes")}</option>
          {equipmentOptions.map((o) => (
            <option key={o} value={o}>{typeLabel(t, o)}</option>
          ))}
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

function Mine({ user, t }) {
  const empty = { type: "", model: "", pricePerDay: "", location: user.location || "", description: "" };
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState({});
  const [listed, setListed] = useState(false);
  const [mine, setMine] = useState(() => getEquipmentByOwner(user.id));

  const set = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    setErrors((er) => ({ ...er, [field]: undefined }));
    setListed(false);
  };

  const validate = () => {
    const er = {};
    if (!values.type) er.type = "Select a type.";
    if (!(Number(values.pricePerDay) > 0)) er.pricePerDay = "Enter a rent greater than 0.";
    if (values.location.trim().length < 2) er.location = "Enter the location.";
    return er;
  };

  const submit = (e) => {
    e.preventDefault();
    const er = validate();
    setErrors(er);
    if (Object.keys(er).length) return;
    addEquipment(values, user);
    setMine(getEquipmentByOwner(user.id));
    setValues(empty);
    setListed(true);
  };

  const remove = (id) => {
    if (!window.confirm(t("eq.confirm"))) return;
    deleteEquipment(id, user.id);
    setMine(getEquipmentByOwner(user.id));
  };

  return (
    <div className="mycrops-grid eq-mine">
      <form className="card panel" onSubmit={submit} noValidate>
        <h3>{t("eq.formTitle")}</h3>

        <div className="field">
          <label htmlFor="e-type">{t("eq.type")}</label>
          <select id="e-type" value={values.type} onChange={set("type")}>
            <option value="">{t("eq.selectType")}</option>
            {equipmentOptions.map((o) => <option key={o} value={o}>{typeLabel(t, o)}</option>)}
          </select>
          {errors.type && <span className="field-error">{errors.type}</span>}
        </div>

        <div className="field">
          <label htmlFor="e-model">{t("eq.model")}</label>
          <input id="e-model" value={values.model} onChange={set("model")} />
        </div>

        <div className="field">
          <label htmlFor="e-price">{t("eq.price")}</label>
          <input id="e-price" type="number" min="0" value={values.pricePerDay} onChange={set("pricePerDay")} />
          {errors.pricePerDay && <span className="field-error">{errors.pricePerDay}</span>}
        </div>

        <div className="field">
          <label htmlFor="e-loc">{t("mc.location")}</label>
          <input id="e-loc" value={values.location} onChange={set("location")} />
          {errors.location && <span className="field-error">{errors.location}</span>}
        </div>

        <div className="field">
          <label htmlFor="e-desc">{t("mc.desc")}</label>
          <textarea id="e-desc" rows="3" value={values.description} onChange={set("description")} />
        </div>

        {listed && <div className="form-success">{t("eq.listed")}</div>}
        <button className="btn btn-primary">{t("eq.submit")}</button>
      </form>

      <div>
        <h3 className="mine-title">{t("eq.mine")}</h3>
        {mine.length === 0 ? (
          <div className="card panel">{t("eq.noneMine")}</div>
        ) : (
          <div className="mine-list">
            {mine.map((i) => {
              const pending = getBookingsForEquipment(i.id).filter((b) => b.status === "pending").length;
              return (
                <div className="card mine-item" key={i.id}>
                  <div>
                    <strong>{typeLabel(t, i.type)}{i.model ? ` · ${i.model}` : ""}</strong>
                    <span>{formatINR(i.pricePerDay)} {t("eq.perDay")}</span>
                    <span>{i.location}</span>
                    {pending > 0 && <span className="top-bid">{pending} {t("eq.pending")}</span>}
                    <Link to={`/equipment/${i.id}`} className="back-link inline">{t("mk.view")}</Link>
                  </div>
                  <button className="icon-btn" onClick={() => remove(i.id)} aria-label={t("mc.delete")} title={t("mc.delete")}>
                    <Trash2 size={18} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function MyBookings({ user, t }) {
  const bookings = getBookingsByRenter(user.id);

  if (bookings.length === 0) {
    return (
      <div className="card panel">
        <p>{t("eq.noBookings")}</p>
      </div>
    );
  }

  return (
    <div className="mine-list">
      {bookings.map((b) => {
        const item = getEquipmentItem(b.equipmentId);
        return (
          <div className="card mine-item" key={b.id}>
            <div>
              <strong>{item ? typeLabel(t, item.type) : t("eq.removed")}</strong>
              <span>{formatRange(b)} · {b.days} {t("eq.daysUnit")}</span>
              <span>{t("eq.total")}: {formatINR(b.total)}</span>
              {item && <Link to={`/equipment/${item.id}`} className="back-link inline">{t("mk.view")}</Link>}
            </div>
            <span className={`bid-badge ${STATUS_CLASS[b.status]}`}>{t(`eq.st.${b.status}`)}</span>
          </div>
        );
      })}
    </div>
  );
}