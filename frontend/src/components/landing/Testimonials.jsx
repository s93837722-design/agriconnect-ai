import { Link } from "react-router-dom";
import { Star } from "lucide-react";
import SectionHeader from "../common/SectionHeader";
import { testimonials } from "../../data/landingData";

export default function Testimonials() {
  return (
    <>
      <section className="section">
        <div className="container">
          <SectionHeader
            eyebrow="What users say"
            title="Voices from the community"
            subtitle="Illustrative feedback written for this demo."
          />
          <div className="testi-grid">
            {testimonials.map((t) => (
              <div key={t.name} className="card testi-card">
                <div className="stars">{[...Array(5)].map((_, i) => <Star key={i} size={16} fill="currentColor" />)}</div>
                <q>{t.text}</q>
                <div className="testi-person">
                  <strong>{t.name}</strong>
                  <small>{t.role}</small>
                </div>
              </div>
            ))}
          </div>
          <p className="testi-note"><span className="demo-badge">Fictional demo testimonials, not real reviews</span></p>
        </div>
      </section>

      <section className="cta-band">
        <div className="container">
          <h2>Ready to sell smarter?</h2>
          <p>Join AgriConnect AI as a farmer or buyer and trade directly.</p>
          <Link to="/auth" className="btn btn-primary">Get Started</Link>
        </div>
      </section>
    </>
  );
}