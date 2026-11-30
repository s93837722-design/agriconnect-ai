import { CheckCircle2, Tractor, Store } from "lucide-react";
import SectionHeader from "../common/SectionHeader";
import { farmerBenefits, buyerBenefits } from "../../data/landingData";

export default function Benefits() {
  return (
    <section className="section section-alt">
      <div className="container">
        <SectionHeader
          eyebrow="Built for both sides"
          title="Better outcomes for farmers and buyers"
          subtitle="One transparent marketplace where both sides get what they need."
        />
        <div className="benefits-grid">
          <div className="card benefit-card farmer">
            <div className="icon-bubble" style={{ margin: 0 }}><Tractor size={28} /></div>
            <h3 style={{ marginTop: 16 }}>For Farmers</h3>
            <ul>
              {farmerBenefits.map((b) => (
                <li key={b}><CheckCircle2 size={18} /> {b}</li>
              ))}
            </ul>
          </div>
          <div className="card benefit-card buyer">
            <div className="icon-bubble" style={{ margin: 0 }}><Store size={28} /></div>
            <h3 style={{ marginTop: 16 }}>For Buyers</h3>
            <ul>
              {buyerBenefits.map((b) => (
                <li key={b}><CheckCircle2 size={18} /> {b}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}