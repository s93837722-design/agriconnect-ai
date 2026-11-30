import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useLang } from "../context/LanguageContext";
import { updateAccount } from "../services/authService";
import { languages } from "../utils/validators";
import { codeFromName } from "../i18n/translations";

export default function Profile() {
  const { user, updateUser } = useAuth();
  const { t, setLang } = useLang();
  const [values, setValues] = useState({
    name: user.name || "",
    phone: user.phone || "",
    location: user.location || "",
    language: user.language || "English",
  });
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(false);

  const set = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }));
    setErrors((er) => ({ ...er, [field]: undefined }));
    setSaved(false);
  };

  const validate = () => {
    const er = {};
    const digits = values.phone.replace(/\D/g, "");
    if (values.name.trim().length < 2) er.name = "Enter your full name.";
    if (digits.length < 10 || !/^[6-9]/.test(digits.slice(-10)))
      er.phone = "Enter a valid 10-digit Indian mobile number.";
    if (values.location.trim().length < 2) er.location = "Enter your village, town or city.";
    return er;
  };

  const submit = (e) => {
    e.preventDefault();
    const er = validate();
    setErrors(er);
    if (Object.keys(er).length) return;

    const changes = {
      name: values.name.trim(),
      phone: values.phone.trim(),
      location: values.location.trim(),
      language: values.language,
    };
    updateUser(changes);
    updateAccount({ ...user, ...changes });
    setLang(codeFromName(values.language));
    setSaved(true);
  };

  return (
    <div>
      <h1 className="dash-title">{t("side.profile")}</h1>
      <p className="dash-sub">{t("prof.sub")}</p>

      <form className="card profile-card" onSubmit={submit} noValidate>
        <div className="profile-head">
          <div className="avatar big">{values.name.charAt(0) || "?"}</div>
          <div>
            <strong>{user.name}</strong>
            <span className="role-badge">{t(`role.${user.role}`)}</span>
          </div>
        </div>

        <div className="field">
          <label htmlFor="p-name">{t("auth.name")}</label>
          <input id="p-name" value={values.name} onChange={set("name")} />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </div>

        <div className="field">
          <label htmlFor="p-phone">{t("auth.phone")}</label>
          <input id="p-phone" type="tel" value={values.phone} onChange={set("phone")} />
          {errors.phone && <span className="field-error">{errors.phone}</span>}
        </div>

        <div className="field">
          <label htmlFor="p-email">{t("prof.email")}</label>
          <input id="p-email" value={user.email} disabled />
        </div>

        <div className="field">
          <label htmlFor="p-role">{t("prof.role")}</label>
          <input id="p-role" value={t(`role.${user.role}`)} disabled />
        </div>

        <div className="field">
          <label htmlFor="p-location">{t("auth.location")}</label>
          <input id="p-location" value={values.location} onChange={set("location")} />
          {errors.location && <span className="field-error">{errors.location}</span>}
        </div>

        <div className="field">
          <label htmlFor="p-language">{t("auth.language")}</label>
          <select id="p-language" value={values.language} onChange={set("language")}>
            {languages.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>

        {saved && <div className="form-success">{t("prof.saved")}</div>}

        <button className="btn btn-primary">{t("prof.save")}</button>
      </form>
    </div>
  );
}