import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Tractor, Store } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { signUp, logIn } from "../services/authService";
import { validateLogin, validateSignup, languages } from "../utils/validators";

const emptySignup = {
  role: "", name: "", phone: "", email: "", password: "", confirm: "", location: "", language: "",
};

// Defined outside AuthPage so inputs keep focus while typing.
function Field({ name, label, type = "text", placeholder, value, onChange, error, children }) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {children || (
        <input id={name} type={type} value={value} onChange={onChange} placeholder={placeholder} />
      )}
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}

export default function AuthPage() {
  const { login, loginDemo } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [values, setValues] = useState({ ...emptySignup });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  const setValue = (field, value) => {
    setValues((v) => ({ ...v, [field]: value }));
    setErrors((er) => ({ ...er, [field]: undefined }));
  };
  const set = (field) => (e) => setValue(field, e.target.value);

  const switchMode = (m) => {
    setMode(m);
    setErrors({});
    setFormError("");
  };

  const submit = async (e) => {
    e.preventDefault();
    const found = mode === "login" ? validateLogin(values) : validateSignup(values);
    setErrors(found);
    setFormError("");
    if (Object.keys(found).length) return;

    setBusy(true);
    try {
      const user = mode === "login" ? await logIn(values) : await signUp(values);
      login(user);
      navigate("/dashboard");
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const demo = (role) => {
    loginDemo(role);
    navigate("/dashboard");
  };

  const f = (name) => ({ name, value: values[name], onChange: set(name), error: errors[name] });

  return (
    <section className="auth-page">
      <div className="auth-card card">
        <div className="auth-tabs">
          <button type="button" className={mode === "login" ? "active" : ""} onClick={() => switchMode("login")}>Login</button>
          <button type="button" className={mode === "signup" ? "active" : ""} onClick={() => switchMode("signup")}>Sign up</button>
        </div>

        <form onSubmit={submit} noValidate>
          {mode === "signup" && (
            <div className="field">
              <label>I am a</label>
              <div className="role-pick">
                <button type="button" className={values.role === "farmer" ? "selected" : ""} onClick={() => setValue("role", "farmer")}>
                  <Tractor size={22} /> Farmer
                </button>
                <button type="button" className={values.role === "buyer" ? "selected" : ""} onClick={() => setValue("role", "buyer")}>
                  <Store size={22} /> Buyer
                </button>
              </div>
              {errors.role && <span className="field-error">{errors.role}</span>}
            </div>
          )}

          {mode === "signup" && <Field {...f("name")} label="Full name" placeholder="Ramesh Gowda" />}
          {mode === "signup" && <Field {...f("phone")} label="Mobile number" type="tel" placeholder="98765 43210" />}
          <Field {...f("email")} label="Email" type="email" placeholder="you@example.com" />
          <Field {...f("password")} label="Password" type="password" placeholder="At least 8 characters" />
          {mode === "signup" && <Field {...f("confirm")} label="Confirm password" type="password" />}
          {mode === "signup" && <Field {...f("location")} label="Location" placeholder="Village / town, district" />}
          {mode === "signup" && (
            <Field {...f("language")} label="Preferred language">
              <select id="language" value={values.language} onChange={set("language")}>
                <option value="">Select language</option>
                {languages.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </Field>
          )}

          {formError && <div className="form-error">{formError}</div>}

          <button className="btn btn-primary auth-submit" disabled={busy}>
            {busy ? "Please wait..." : mode === "login" ? "Login" : "Create account"}
          </button>
        </form>

        <div className="auth-demo">
          <span>Just exploring? Try a demo</span>
          <div>
            <button type="button" className="btn btn-green" onClick={() => demo("farmer")}>Farmer demo</button>
            <button type="button" className="btn btn-outline-dark" onClick={() => demo("buyer")}>Buyer demo</button>
          </div>
        </div>
      </div>
    </section>
  );
}
