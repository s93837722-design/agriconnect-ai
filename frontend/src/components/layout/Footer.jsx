import { Link } from "react-router-dom";
import { Sprout, Mail, Phone, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="logo">
              <span className="logo-mark"><Sprout size={22} /></span>
              <span>Agri<em>Connect</em> AI</span>
            </div>
            <p>Connecting farmers directly with buyers for fair prices, transparent bidding and smarter agriculture.</p>
          </div>
          <div>
            <h4>Platform</h4>
            <ul>
              <li><Link to="/marketplace">Marketplace</Link></li>
              <li><Link to="/equipment">Equipment</Link></li>
              <li><Link to="/market-intelligence">Market Intelligence</Link></li>
              <li><Link to="/ai-assistant">AI Assistant</Link></li>
            </ul>
          </div>
          <div>
            <h4>Account</h4>
            <ul>
              <li><Link to="/auth">Login</Link></li>
              <li><Link to="/auth">Sign up</Link></li>
              <li><Link to="/">Home</Link></li>
            </ul>
          </div>
          <div>
            <h4>Contact (demo)</h4>
            <ul className="footer-contact">
              <li><Mail size={16} /> hello@agriconnect.example</li>
              <li><Phone size={16} /> +91 00000 00000</li>
              <li><MapPin size={16} /> Karnataka, India</li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          © 2026 AgriConnect AI. Hackathon prototype. All data shown is demo data.
        </div>
      </div>
    </footer>
  );
}