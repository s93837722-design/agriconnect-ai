import { Link } from "react-router-dom";
import { MapPin, User } from "lucide-react";
import SectionHeader from "../common/SectionHeader";
import { featuredCrops } from "../../data/landingData";

export default function FeaturedCrops() {
  return (
    <section className="section">
      <div className="container">
        <SectionHeader
          eyebrow="Featured crops"
          title="Fresh listings from Karnataka"
          subtitle="Sample listings shown for demonstration. Farmers, prices and quantities are fictional."
        />
        <div className="crops-grid">
          {featuredCrops.map((c) => (
            <div key={c.id} className="card crop-tile">
              <div className="crop-visual" style={{ background: c.color }}>{c.emoji}</div>
              <div className="crop-body">
                <h3>{c.name}</h3>
                <div className="crop-meta">
                  <span><User size={13} /> {c.farmer}</span>
                  <span><MapPin size={13} /> {c.location} · {c.quantity}</span>
                </div>
                <div className="crop-foot">
                  <span className="crop-price">{c.price}</span>
                  <span className="grade">{c.grade}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="center-action">
          <Link to="/marketplace" className="btn btn-green">View all crops</Link>
          <p style={{ marginTop: 12 }}><span className="demo-badge">Demo data</span></p>
        </div>
      </div>
    </section>
  );
}