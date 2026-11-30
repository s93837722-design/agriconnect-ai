import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useLang } from "../context/LanguageContext";
import { addMoney, getBalance, getTransactions } from "../services/walletService";
import { renderMessage } from "../utils/message";
import { formatINR } from "../utils/format";

const AMOUNTS = [1000, 10000, 100000];

const money = (n) => (n < 0 ? "-" : "") + formatINR(Math.abs(n));
const fmtTime = (ms) =>
  new Date(ms).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export default function Wallet() {
  const { user } = useAuth();
  const { t } = useLang();
  const [balance, setBalance] = useState(0);
  const [txs, setTxs] = useState([]);
  useEffect(() => { refresh(); }, [user.id]);

  const refresh = () => {
    getBalance(user.id).then(setBalance).catch(() => {});
    getTransactions(user.id).then(setTxs).catch(() => {});
  };

  useEffect(() => {
    // "storage" fires when ANOTHER tab changes the wallet.
    const onStorage = () => {
      getBalance(user.id).then(setBalance).catch(() => {});
      getTransactions(user.id).then(setTxs).catch(() => {});
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [user.id]);

  const add = async (amount) => {
    try { await addMoney(user.id, amount); } catch (err) { window.alert(err.message); }
    refresh();
  };

  return (
    <div>
      <h1 className="dash-title">{t("p8.wl.title")}</h1>
      <p className="dash-sub">{t("p8.wl.sub")}</p>

      <div className="card panel wallet-card">
        <span className="wallet-label">{t("p8.wl.balance")}</span>
        <strong className={`wallet-balance ${balance < 0 ? "negative" : ""}`}>{money(balance)}</strong>
        {balance < 0 && <small className="wallet-note">{t("p8.wl.due")}</small>}
        <div className="wallet-add">
          <span>{t("p8.wl.add")}</span>
          <div className="wallet-buttons">
            {AMOUNTS.map((a) => (
              <button key={a} className="btn btn-outline-dark" onClick={() => add(a)}>
                + {formatINR(a)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <h3 className="mine-title wallet-history">{t("p8.wl.history")}</h3>
      {txs.length === 0 ? (
        <div className="card panel">{t("p8.wl.none")}</div>
      ) : (
        <div className="mine-list">
          {txs.map((x) => (
            <div className="card mine-item" key={x.id}>
              <div>
                <strong>{renderMessage(t, x.key, x.params)}</strong>
                <span>{fmtTime(x.createdAt)}</span>
              </div>
              <strong className={x.type === "credit" ? "tx-credit" : "tx-debit"}>
                {x.type === "credit" ? "+" : "-"}{formatINR(x.amount)}
              </strong>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}