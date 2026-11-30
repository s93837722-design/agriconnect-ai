import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Sprout, Menu, X, LogOut } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useLang } from "../../context/LanguageContext";
import { languageOptions } from "../../i18n/translations";

const links = [
  { to: "/", key: "nav.home" },
  { to: "/marketplace", key: "nav.marketplace" },
  { to: "/equipment", key: "nav.equipment" },
  { to: "/market-intelligence", key: "nav.intel" },
  { to: "/ai-assistant", key: "nav.ai" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { lang, setLang, t } = useLang();
  const isHome = pathname === "/";
  const solid = !isHome || scrolled || open;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className={`navbar ${solid ? "solid" : ""}`}>
      <div className="container navbar-inner">
        <Link to="/" className="logo">
          <span className="logo-mark"><Sprout size={22} /></span>
          <span>Agri<em>Connect</em> AI</span>
        </Link>

        <nav className={`nav-links ${open ? "open" : ""}`}>
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === "/"} className="nav-link">
              {t(l.key)}
            </NavLink>
          ))}

          <select
            aria-label="Language"
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            style={{
              padding: "8px 10px",
              borderRadius: 999,
              border: "1px solid #d9e2dc",
              background: "#fff",
              color: "#1b4332",
              font: "inherit",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {languageOptions.map((o) => (
              <option key={o.code} value={o.code}>{o.label}</option>
            ))}
          </select>

          {user ? (
            <>
              <Link to="/dashboard" className="btn btn-primary nav-cta">{t("nav.dashboard")}</Link>
              <button className="nav-link nav-logout" onClick={handleLogout}>
                <LogOut size={16} /> {t("nav.logout")}
              </button>
            </>
          ) : (
            <Link to="/auth" className="btn btn-primary nav-cta">{t("nav.login")}</Link>
          )}
        </nav>

        <button className="menu-toggle" onClick={() => setOpen(!open)} aria-label="Toggle menu">
          {open ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>
    </header>
  );
}