import { useState } from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { useLang } from "../context/LanguageContext";
import { CROPS, analyse, fmtPct, monthLabels } from "../data/marketPrices";
import { formatINR } from "../utils/format";

const LOCALES = { en: "en-IN", kn: "kn-IN", hi: "hi-IN" };
const TREND_ICON = { rising: TrendingUp, falling: TrendingDown, steady: Minus };

function LineChart({ prices, labels }) {
  const W = 640, H = 260, L = 64, R = 20, T = 20, B = 36;
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const pad = (max - min) * 0.15 || 50;
  const lo = min - pad;
  const hi = max + pad;
  const x = (i) => L + (i * (W - L - R)) / (prices.length - 1);
  const y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const points = prices.map((p, i) => `${x(i)},${y(p)}`).join(" ");
  const ticks = [0, 1, 2, 3].map((k) => lo + ((hi - lo) * k) / 3);

  return (
    <svg className="p9-chart" viewBox={`0 0 ${W} ${H}`} role="img">
      {ticks.map((v, i) => (
        <g key={i}>
          <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="#e1e8e3" />
          <text x={L - 8} y={y(v) + 4} textAnchor="end" fontSize="11" fill="#6b7a70">
            {formatINR(Math.round(v / 10) * 10)}
          </text>
        </g>
      ))}
      <polyline points={points} fill="none" stroke="#1b6b3a" strokeWidth="3" strokeLinejoin="round" />
      {prices.map((p, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(p)} r="4.5" fill="#fff" stroke="#1b6b3a" strokeWidth="2.5" />
          <text x={x(i)} y={H - 12} textAnchor="middle" fontSize="12" fill="#6b7a70">{labels[i]}</text>
        </g>
      ))}
      <text x={x(prices.length - 1)} y={y(prices[prices.length - 1]) - 12} textAnchor="end" fontSize="12" fontWeight="700" fill="#1b6b3a">
        {formatINR(prices[prices.length - 1])}
      </text>
    </svg>
  );
}

export default function MarketIntelligence() {
  const { t, lang } = useLang();
  const [selected, setSelected] = useState(CROPS[0].name);

  const crop = CROPS.find((c) => c.name === selected);
  const s = analyse(crop.prices);
  const labels = monthLabels(LOCALES[lang] || "en-IN");
  const dir = (n) => (n > 0 ? "p9-up" : n < 0 ? "p9-down" : "");

  return (
    <div className="p9-page">
      <h1 className="dash-title">{t("p9.mi.title")}</h1>
      <p className="dash-sub">
        {t("p9.mi.sub")} <span className="sample-badge">{t("p9.mi.sample")}</span>
      </p>
      <p className="p9-note">{t("p9.mi.note")}</p>

      <div className="p9-chips" aria-label={t("p9.mi.select")}>
        {CROPS.map((c) => (
          <button
            key={c.name}
            className={`p9-chip ${c.name === selected ? "active" : ""}`}
            onClick={() => setSelected(c.name)}
          >
            {t(`p9.crop.${c.name}`)}
          </button>
        ))}
      </div>

      <div className="p9-stats">
        <div className="card p9-stat">
          <span>{t("p9.mi.current")}</span>
          <strong>{formatINR(s.latest)}</strong>
        </div>
        <div className="card p9-stat">
          <span>{t("p9.mi.change")}</span>
          <strong className={dir(s.monthChange)}>{fmtPct(s.monthChange)}</strong>
        </div>
        <div className="card p9-stat">
          <span>{t("p9.mi.high")}</span>
          <strong>{formatINR(s.high)}</strong>
        </div>
        <div className="card p9-stat">
          <span>{t("p9.mi.low")}</span>
          <strong>{formatINR(s.low)}</strong>
        </div>
        <div className="card p9-stat">
          <span>{t("p9.mi.avg")}</span>
          <strong>{formatINR(s.avg)}</strong>
        </div>
      </div>

      <div className="card panel">
        <h3>{t(`p9.crop.${crop.name}`)} · {t("p9.mi.chart")}</h3>
        <LineChart prices={crop.prices} labels={labels} />
      </div>

      <div className={`card panel p9-advice ${s.trend}`}>
        <h3>{t("p9.mi.advice")}</h3>
        <p>{t(`p9.mi.${s.trend}`)}</p>
      </div>

      <h3 className="mine-title p9-all">{t("p9.mi.all")}</h3>
      <div className="mine-list">
        {CROPS.map((c) => {
          const a = analyse(c.prices);
          const Icon = TREND_ICON[a.trend];
          return (
            <div
              key={c.name}
              className="card mine-item p9-row"
              onClick={() => setSelected(c.name)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === "Enter" && setSelected(c.name)}
            >
              <div>
                <strong>{t(`p9.crop.${c.name}`)}</strong>
                <span>{formatINR(a.latest)} · {t("p9.mi.perQ")}</span>
              </div>
              <strong className={dir(a.recent)}>
                <Icon size={16} /> {t(`p9.mi.t.${a.trend}`)} ({fmtPct(a.monthChange)})
              </strong>
            </div>
          );
        })}
      </div>
    </div>
  );
}