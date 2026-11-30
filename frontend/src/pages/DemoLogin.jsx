import { useNavigate } from "react-router-dom";
import { Tractor, Store } from "lucide-react";
import { useAuth } from "../context/AuthContext";

// Temporary page. Phase 3 replaces it with the real login and signup forms.
export default function DemoLogin() {
  const { loginDemo } = useAuth();
  const navigate = useNavigate();

  const enter = (role) => {
    loginDemo(role);
    navigate("/dashboard");
  };

  return (
    <section className="placeholder-page">
      <div className="container">
        <div className="card">
          <span className="demo-badge">Temporary demo login</span>
          <h1>Choose a demo role</h1>
          <p>The full login and signup forms arrive in Phase 3. This is demo access only, not real authentication.</p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <button className="btn btn-green" onClick={() => enter("farmer")}>
              <Tractor size={18} /> Continue as Farmer
            </button>
            <button className="btn btn-outline-dark" onClick={() => enter("buyer")}>
              <Store size={18} /> Continue as Buyer
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}