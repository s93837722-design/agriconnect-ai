import { Construction } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLang } from "../context/LanguageContext";

const titleKeys = {
  "Dashboard": "side.dashboard",
  "My Crops": "side.myCrops",
  "My Bids": "side.myBids",
  "Wallet": "side.wallet",
  "Rewards": "side.rewards",
  "Notifications": "side.notifications",
  "Profile": "side.profile",
};

export default function DashboardPlaceholder({ title, phase }) {
  const { user } = useAuth();
  const { t } = useLang();

  return (
    <div>
      <h1 className="dash-title">{t(titleKeys[title] || title)}</h1>
      <p className="dash-sub">{t("dash.welcome")}, {user.name} ({t(`role.${user.role}`)})</p>
      <div className="card dash-placeholder">
        <div className="icon-bubble"><Construction size={28} /></div>
        <h3>{t("dash.comingIn")} {phase}</h3>
        <p>{t("dash.wired")}</p>
      </div>
    </div>
  );
}