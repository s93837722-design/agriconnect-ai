// SAMPLE data only. Member A's Supabase tables will replace this later.

export const dashboardStats = {
  farmer: [
    { key: "stat.listings", value: "3", icon: "sprout" },
    { key: "stat.bidsReceived", value: "7", icon: "gavel" },
    { key: "stat.earnings", value: "₹48,500", icon: "rupee" },
    { key: "stat.points", value: "320", icon: "gift" },
  ],
  buyer: [
    { key: "stat.activeBids", value: "4", icon: "gavel" },
    { key: "stat.purchases", value: "6", icon: "bag" },
    { key: "stat.wallet", value: "₹25,000", icon: "wallet" },
    { key: "stat.won", value: "2", icon: "trophy" },
  ],
};

export const quickActions = {
  farmer: [
    { to: "/my-crops", key: "qa.listCrop" },
    { to: "/marketplace", key: "qa.browse" },
    { to: "/my-bids", key: "qa.myBids" },
  ],
  buyer: [
    { to: "/marketplace", key: "qa.browse" },
    { to: "/my-bids", key: "qa.myBids" },
    { to: "/wallet", key: "qa.wallet" },
  ],
};

export const demoNotifications = [
  { id: "f1", role: "farmer", titleKey: "n.f1.t", bodyKey: "n.f1.b", timeKey: "time.2h", read: false },
  { id: "f2", role: "farmer", titleKey: "n.f2.t", bodyKey: "n.f2.b", timeKey: "time.1d", read: false },
  { id: "f3", role: "farmer", titleKey: "n.f3.t", bodyKey: "n.f3.b", timeKey: "time.3d", read: true },
  { id: "b1", role: "buyer", titleKey: "n.b1.t", bodyKey: "n.b1.b", timeKey: "time.2h", read: false },
  { id: "b2", role: "buyer", titleKey: "n.b2.t", bodyKey: "n.b2.b", timeKey: "time.1d", read: false },
  { id: "b3", role: "buyer", titleKey: "n.b3.t", bodyKey: "n.b3.b", timeKey: "time.3d", read: true },
];