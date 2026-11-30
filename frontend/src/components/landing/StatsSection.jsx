import { platformStats } from "../../data/landingData";

export default function StatsSection() {
  return (
    <section className="stats-wrap">
      <div className="container">
        <div className="stats-grid">
          {platformStats.map((s) => (
            <div key={s.label} className="card stat-item">
              <h3>{s.value}</h3>
              <p>{s.label}</p>
            </div>
          ))}
        </div>
        <p className="stats-note"><span className="demo-badge">Demo data, not real platform statistics</span></p>
      </div>
    </section>
  );
}