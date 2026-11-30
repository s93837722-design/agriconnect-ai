import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLang } from "../context/LanguageContext";
import { addCrop, deleteCrop, getCropsByFarmer } from "../services/cropService";
import { cropOptions } from "../data/cropOptions";
import { formatINR } from "../utils/format";

export default function MyCrops() {
  const { user } = useAuth();
  const { t } = useLang();

  if (user.role !== "farmer") {
    return (
      <div>
        <h1 className="dash-title">{t("side.purchased")}</h1>
        <div className="card panel">{t("mc.buyerNote")}</div>
      </div>
    );
  }

  return <FarmerCrops user={user} t={t} />;
}

function FarmerCrops({ user, t }) {
  const empty = { crop: "", variety: "", quantity: "", basePrice: "", location: user.location || "", description: "" };
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState({});
  const [listed, setListed] = useState(false);
  const [mine, setMine] = useState([]);
  const reload = () => getCropsByFarmer(user.id).then(setMine).catch(() => {});
  useEffect(() => { reload(); }, []);

  const set = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    setErrors((er) => ({ ...er, [field]: undefined }));
    setListed(false);
  };

  const validate = () => {
    const er = {};
    if (!values.crop) er.crop = "Select a crop.";
    if (!(Number(values.quantity) > 0)) er.quantity = "Enter a quantity greater than 0.";
    if (!(Number(values.basePrice) > 0)) er.basePrice = "Enter a price greater than 0.";
    if (values.location.trim().length < 2) er.location = "Enter the location.";
    return er;
  };

  const submit = async (e) => {
    e.preventDefault();
    const er = validate();
    setErrors(er);
    if (Object.keys(er).length) return;
    try { await addCrop(values, user); } catch (err) { setErrors({ crop: err.message }); return; }
    await reload();
    setValues(empty);
    setListed(true);
  };

  const remove = async (id) => {
    if (!window.confirm(t("mc.confirm"))) return;
    try { await deleteCrop(id, user.id); } catch (err) { window.alert(err.message); }
    await reload();
  };

  return (
    <div>
      <h1 className="dash-title">{t("mc.title")}</h1>
      <p className="dash-sub">{t("mc.sub")}</p>

      <div className="mycrops-grid">
        <form className="card panel" onSubmit={submit} noValidate>
          <h3>{t("mc.formTitle")}</h3>

          <div className="field">
            <label htmlFor="m-crop">{t("mc.crop")}</label>
            <select id="m-crop" value={values.crop} onChange={set("crop")}>
              <option value="">{t("mc.select")}</option>
              {cropOptions.map((c) => <option key={c} value={c}>{t(`crop.${c}`)}</option>)}
            </select>
            {errors.crop && <span className="field-error">{errors.crop}</span>}
          </div>

          <div className="field">
            <label htmlFor="m-variety">{t("mc.variety")}</label>
            <input id="m-variety" value={values.variety} onChange={set("variety")} />
          </div>

          <div className="field">
            <label htmlFor="m-qty">{t("mc.qty")}</label>
            <input id="m-qty" type="number" min="0" value={values.quantity} onChange={set("quantity")} />
            {errors.quantity && <span className="field-error">{errors.quantity}</span>}
          </div>

          <div className="field">
            <label htmlFor="m-price">{t("mc.price")}</label>
            <input id="m-price" type="number" min="0" value={values.basePrice} onChange={set("basePrice")} />
            {errors.basePrice && <span className="field-error">{errors.basePrice}</span>}
          </div>

          <div className="field">
            <label htmlFor="m-loc">{t("mc.location")}</label>
            <input id="m-loc" value={values.location} onChange={set("location")} />
            {errors.location && <span className="field-error">{errors.location}</span>}
          </div>

          <div className="field">
            <label htmlFor="m-desc">{t("mc.desc")}</label>
            <textarea id="m-desc" rows="3" value={values.description} onChange={set("description")} />
          </div>

          {listed && <div className="form-success">{t("mc.listed")}</div>}
          <button className="btn btn-primary">{t("mc.submit")}</button>
        </form>

        <div>
          <h3 className="mine-title">{t("mc.mine")}</h3>
          {mine.length === 0 ? (
            <div className="card panel">{t("mc.none")}</div>
          ) : (
            <div className="mine-list">
              {mine.map((c) => {
                const key = `crop.${c.crop}`;
                const name = t(key) === key ? c.crop : t(key);
                return (
                  <div className="card mine-item" key={c.id}>
                    <div>
                      <strong>{name}{c.variety ? ` · ${c.variety}` : ""}</strong>
                      <span>{c.quantity} {t("mk.quintals")} · {formatINR(c.basePrice)} {t("mk.perQuintal")}</span>
                      <span>{c.location}</span>
                    </div>
                    <button className="icon-btn" onClick={() => remove(c.id)} aria-label={t("mc.delete")} title={t("mc.delete")}>
                      <Trash2 size={18} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}