import { Link } from "react-router-dom";
import { Bot, Mic, Send, CheckCircle2 } from "lucide-react";
import { aiChatPreview } from "../../data/landingData";

export default function AiPreview() {
  return (
    <section className="section section-alt">
      <div className="container split">
        <div>
          <span className="eyebrow" style={{ textAlign: "left" }}>AI agricultural assistant</span>
          <h2>Ask questions in your own language</h2>
          <p>An assistant that guides farmers through listing crops, bidding, rewards and market decisions, with voice support planned.</p>
          <ul className="check-list">
            <li><CheckCircle2 size={18} /> Multilingual chat and voice input</li>
            <li><CheckCircle2 size={18} /> Step-by-step help for listing and bidding</li>
            <li><CheckCircle2 size={18} /> Market guidance before you sell</li>
          </ul>
          <Link to="/ai-assistant" className="btn btn-green">Try the assistant</Link>
        </div>

        <div className="card chat-preview">
          <div className="chat-head">
            <div className="chat-title">
              <div className="icon-bubble"><Bot size={22} /></div> AgriConnect Assistant
            </div>
            <span className="demo-badge">Simulated preview</span>
          </div>
          {aiChatPreview.map((m, i) => (
            <div key={i} className={`bubble ${m.from}`}>{m.text}</div>
          ))}
          <div className="chat-input">
            <Mic size={18} /> <span>Ask anything about farming...</span> <Send size={18} />
          </div>
        </div>
      </div>
    </section>
  );
}