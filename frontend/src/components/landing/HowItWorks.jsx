import { UserPlus, PackagePlus, Gavel, BadgeCheck, Gift } from "lucide-react";
import SectionHeader from "../common/SectionHeader";
import { steps } from "../../data/landingData";

const icons = { UserPlus, PackagePlus, Gavel, BadgeCheck, Gift };

export default function HowItWorks() {
  return (
    <section className="section">
      <div className="container">
        <SectionHeader
          eyebrow="How it works"
          title="From field to buyer in five simple steps"
          subtitle="No middlemen. Farmers list, buyers compete, and the best offer wins."
        />
        <div className="steps-grid">
          {steps.map((s, i) => {
            const Icon = icons[s.icon];
            return (
              <div key={s.title} className="card step-card">
                <span className="step-num">0{i + 1}</span>
                <div className="icon-bubble"><Icon size={28} /></div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}