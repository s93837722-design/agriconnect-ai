import { Link } from "react-router-dom";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { CheckCircle2 } from "lucide-react";
import { marketTrend } from "../../data/landingData";

export default function MarketPreview() {
  return (
    <section className="section">
      <div className="container split">
        <div className="card chart-card">
          <h3>Paddy price trend (₹ / quintal)</h3>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={marketTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e9de" />
                <XAxis dataKey="month" stroke="#8a9a8f" />
                <YAxis stroke="#8a9a8f" domain={["dataMin - 50", "dataMax + 50"]} />
                <Tooltip />
                <Line type="monotone" dataKey="price" stroke="#1b6b45" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="chart-note"><span className="demo-badge">Sample demo data, not live market prices</span></p>
        </div>

        <div>
          <span className="eyebrow" style={{ textAlign: "left" }}>Market intelligence</span>
          <h2>Know the price before you sell</h2>
          <p>Compare crop prices across markets, view historical trends and see forecasts to choose the right time and place to sell.</p>
          <ul className="check-list">
            <li><CheckCircle2 size={18} /> Compare prices across markets</li>
            <li><CheckCircle2 size={18} /> Historical price charts and trend indicators</li>
            <li><CheckCircle2 size={18} /> Forecasts with clear data source information</li>
          </ul>
          <Link to="/market-intelligence" className="btn btn-green">Explore market insights</Link>
        </div>
      </div>
    </section>
  );
}