import { Link } from "react-router-dom";
import { ArrowRight, TrendingUp, Sparkles } from "lucide-react";

export default function Hero() {
  return (
    <section className="hero">
      <div className="container hero-grid">
        <div>
          <span className="hero-tag"><Sparkles size={16} /> Direct farmer-to-buyer trading</span>
          <h1>Grow More. Earn Better. <span>Sell Smarter.</span></h1>
          <p className="hero-desc">
            AgriConnect AI connects farmers directly with buyers through competitive bidding,
            market insights and an AI assistant, so crops sell at fair, transparent prices without middlemen.
          </p>
          <div className="hero-actions">
            <Link to="/auth" className="btn btn-primary">Get Started <ArrowRight size={18} /></Link>
            <Link to="/marketplace" className="btn btn-outline">Explore Marketplace</Link>
          </div>
          <div className="hero-flow">
            <b>List crop</b> → <b>Buyers bid</b> → <b>Farmer accepts</b> → <b>Transaction recorded</b> → <b>Rewards earned</b>
          </div>
        </div>

        <div className="bid-demo">
          <div className="bid-demo-head">
            <h3>🌾 Paddy (Sona Masuri)</h3>
            <span className="demo-badge">Demo preview</span>
          </div>
          <small>Shivamogga · 50 quintal · Grade A</small>
          <div className="bid-price">
            ₹2,410 <span className="bid-up"><TrendingUp size={14} /> +₹60</span>
          </div>
          <div className="bid-row"><span>Expected price</span><span>₹2,350</span></div>
          <div className="bid-row"><span>Bidders</span><span>5</span></div>
          <div className="bid-row"><span>Latest bid</span><span>₹2,410</span></div>
        </div>
      </div>
    </section>
  );
}