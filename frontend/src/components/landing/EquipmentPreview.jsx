import { Link } from "react-router-dom";
import SectionHeader from "../common/SectionHeader";
import { equipmentCategories } from "../../data/landingData";

export default function EquipmentPreview() {
  return (
    <section className="section section-alt">
      <div className="container">
        <SectionHeader
          eyebrow="Equipment marketplace"
          title="Everything your farm needs, in one place"
          subtitle="Seeds, fertilizers, tools, irrigation, machinery and crop protection."
        />
        <div className="equip-grid">
          {equipmentCategories.map((e) => (
            <div key={e.name} className="card equip-item">
              <div className="equip-emoji">{e.emoji}</div>
              <h3>{e.name}</h3>
              <p>{e.text}</p>
            </div>
          ))}
        </div>
        <div className="center-action">
          <Link to="/equipment" className="btn btn-green">Shop equipment</Link>
        </div>
      </div>
    </section>
  );
}