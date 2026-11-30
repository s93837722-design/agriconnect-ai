import { useEffect, useRef, useState } from "react";
import { Bot } from "lucide-react";
import { useLang } from "../context/LanguageContext";
import { answer } from "../services/assistantService";
import { renderMessage } from "../utils/message";

const QUESTIONS = ["p9.ai.q1", "p9.ai.q2", "p9.ai.q3", "p9.ai.q4"];

export default function AIAssistant() {
  const { t } = useLang();
  const nextId = useRef(2);
  const logRef = useRef(null);
  const [text, setText] = useState("");
  const [messages, setMessages] = useState([
    { id: 1, from: "bot", reply: { key: "p9.ai.hello", params: {} } },
  ]);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [messages]);

  const send = (q) => {
    const question = q.trim();
    if (!question) return;
    const id = nextId.current;
    nextId.current += 2;
    setMessages((m) => [
      ...m,
      { id, from: "user", text: question },
      { id: id + 1, from: "bot", reply: answer(question) },
    ]);
    setText("");
  };

  // Bot replies are stored as keys, so they re-translate when the language changes.
  const show = (reply) => {
    const params = { ...reply.params };
    if (params.crop) params.crop = t(`p9.crop.${params.crop}`);
    return renderMessage(t, reply.key, params);
  };

  return (
    <div className="p9-page">
      <h1 className="dash-title">{t("p9.ai.title")}</h1>
      <p className="dash-sub">{t("p9.ai.sub")}</p>
      <p className="p9-note">{t("p9.ai.demo")}</p>

      <div className="card panel chat-box">
        <div className="chat-log" ref={logRef}>
          {messages.map((m) => (
            <div key={m.id} className={`chat-msg ${m.from}`}>
              {m.from === "bot" && <Bot size={16} className="chat-bot-icon" />}
              {m.from === "bot" ? show(m.reply) : m.text}
            </div>
          ))}
        </div>

        <div className="chat-try">
          <span>{t("p9.ai.try")}</span>
          <div className="p9-chips">
            {QUESTIONS.map((k) => (
              <button key={k} className="p9-chip" onClick={() => send(t(k))}>
                {t(k)}
              </button>
            ))}
          </div>
        </div>

        <div className="chat-input">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send(text)}
            placeholder={t("p9.ai.placeholder")}
          />
          <button className="chat-send" onClick={() => send(text)}>{t("p9.ai.send")}</button>
        </div>
      </div>
    </div>
  );
}