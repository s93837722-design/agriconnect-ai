import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useLang } from "../context/LanguageContext";
import { getCrops } from "../services/cropService";
import { cropOptions } from "../data/cropOptions";
import CropCard from "../components/common/CropCard";

export default function Marketplace() {
  const { t } = useLang();
  const [crops, setCrops] = useState([]);
  useEffect(() => { getCrops().then(setCrops).catch(() => {}); }, []);
  const [query, setQuery] = useState("");
  const [cropFilter, setCropFilter] = useState("");
  const [sort, setSort] = useState("newest");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = crops.filter((c) => c.status === "active");
    if (cropFilter) list = list.filter((c) => c.crop === cropFilter);
    if (q) {
      list = list.filter((c) =>
        [c.crop, c.variety, c.farmerName, c.location].join(" ").toLowerCase().includes(q)
      );
    }
    if (sort === "low") list = [...list].sort((a, b) => a.basePrice - b.basePrice);
    else if (sort === "high") list = [...list].sort((a, b) => b.basePrice - a.basePrice);
    else list = [...list].sort((a, b) => b.createdAt - a.createdAt);
    return list;
  }, [crops, query, cropFilter, sort]);

  const reset = () => {
    setQuery("");
    setCropFilter("");
    setSort("newest");
  };

  return (
    <section className="market-page">
      <div className="container">
        <h1>{t("mk.title")}</h1>
        <p className="market-sub">{t("mk.sub")}</p>

        <div className="market-filters card">
          <div className="search-box">
            <Search size={18} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("mk.search")}
            />
          </div>
          <select value={cropFilter} onChange={(e) => setCropFilter(e.target.value)} aria-label={t("mc.crop")}>
            <option value="">{t("mk.allCrops")}</option>
            {cropOptions.map((c) => (
              <option key={c} value={c}>{t(`crop.${c}`)}</option>
            ))}
          </select>
          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label={t("mk.sortLabel")}>
            <option value="newest">{t("mk.newest")}</option>
            <option value="low">{t("mk.priceLow")}</option>
            <option value="high">{t("mk.priceHigh")}</option>
          </select>
          <button className="btn btn-outline-dark" onClick={reset}>{t("mk.reset")}</button>
        </div>

        <p className="result-count">{results.length} {t("mk.found")}</p>

        {results.length === 0 ? (
          <div className="card empty-box">{t("mk.none")}</div>
        ) : (
          <div className="crop-grid">
            {results.map((c) => <CropCard key={c.id} crop={c} />)}
          </div>
        )}
      </div>
    </section>
  );
}