import { Link } from "react-router-dom";
import { Construction } from "lucide-react";

export default function ComingSoon({ title, phase }) {
  return (
    <section className="placeholder-page">
      <div className="container">
        <div className="card">
          <div className="icon-bubble"><Construction size={28} /></div>
          <h1>{title}</h1>
          <p>This page will be built in {phase || "a later phase"}.</p>
          <Link to="/" className="btn btn-green">Back to Home</Link>
        </div>
      </div>
    </section>
  );
}