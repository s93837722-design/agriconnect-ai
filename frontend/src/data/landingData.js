// All values here are DEMO data for the hackathon prototype.
// They are not live, verified, or real market figures.

export const platformStats = [
  { value: "1,200+", label: "Farmers onboarded (demo)" },
  { value: "350+", label: "Verified buyers (demo)" },
  { value: "₹4.2 Cr", label: "Crop value traded (demo)" },
  { value: "18%", label: "Avg. price improvement (demo)" },
];

export const steps = [
  { icon: "UserPlus", title: "Register", text: "Sign up as a farmer or buyer in under a minute." },
  { icon: "PackagePlus", title: "List Crops", text: "Farmers add crop details, quantity, quality and expected price." },
  { icon: "Gavel", title: "Bid Competitively", text: "Buyers place bids and the best offers rise to the top." },
  { icon: "BadgeCheck", title: "Accept & Sell", text: "Farmer accepts the best bid and the transaction is recorded." },
  { icon: "Gift", title: "Earn Rewards", text: "Reward points are credited after every completed sale." },
];

export const farmerBenefits = [
  "Sell directly to buyers without intermediaries",
  "Competitive bidding to discover better prices",
  "AI assistant in your preferred language",
  "Market price insights before you sell",
  "Reward points on listings and completed sales",
  "Shop seeds, fertilizers and tools in one place",
];

export const buyerBenefits = [
  "Source crops directly from farmers in Karnataka",
  "Transparent quality grades and harvest dates",
  "Bid on the crops you want at fair prices",
  "Wallet-based payments with clear history",
  "Save favourite crops and track your bids",
  "Recommendations based on what you buy",
];

export const featuredCrops = [
  { id: 1, name: "Paddy (Sona Masuri)", farmer: "Ramesh Gowda", location: "Shivamogga", quantity: "50 quintal", price: "₹2,350 / quintal", grade: "Grade A", emoji: "🌾", color: "#fdf1cf" },
  { id: 2, name: "Arecanut", farmer: "Suresh Hegde", location: "Sagara", quantity: "20 quintal", price: "₹48,000 / quintal", grade: "Grade A", emoji: "🌰", color: "#f3e3d3" },
  { id: 3, name: "Maize", farmer: "Basavaraj Patil", location: "Davangere", quantity: "80 quintal", price: "₹2,150 / quintal", grade: "Grade B", emoji: "🌽", color: "#fff1b8" },
  { id: 4, name: "Ragi", farmer: "Lakshmi Devi", location: "Mandya", quantity: "35 quintal", price: "₹3,800 / quintal", grade: "Grade A", emoji: "🌱", color: "#e1f3e4" },
  { id: 5, name: "Tomato", farmer: "Manjunath K", location: "Kolar", quantity: "15 quintal", price: "₹1,800 / quintal", grade: "Grade B", emoji: "🍅", color: "#fde2df" },
  { id: 6, name: "Coconut", farmer: "Geetha Shetty", location: "Tumakuru", quantity: "5,000 nuts", price: "₹24 / nut", grade: "Grade A", emoji: "🥥", color: "#efe9df" },
];

export const aiChatPreview = [
  { from: "user", text: "Which market has a better price for my paddy?" },
  { from: "bot", text: "I will compare nearby markets and show recent price trends so you can decide when to sell." },
  { from: "user", text: "How can I earn reward points?" },
  { from: "bot", text: "You earn points for registering, completing your profile, listing crops and completing sales." },
];

export const marketTrend = [
  { month: "Jun", price: 2100 },
  { month: "Jul", price: 2180 },
  { month: "Aug", price: 2150 },
  { month: "Sep", price: 2260 },
  { month: "Oct", price: 2310 },
  { month: "Nov", price: 2350 },
];

export const equipmentCategories = [
  { emoji: "🌱", name: "Seeds", text: "Certified seed varieties" },
  { emoji: "🧪", name: "Fertilizers", text: "Organic and chemical options" },
  { emoji: "🛠️", name: "Farming Tools", text: "Hand tools and sprayers" },
  { emoji: "💧", name: "Irrigation", text: "Drip kits, pipes and pumps" },
  { emoji: "🚜", name: "Tractors & Machinery", text: "Equipment for every farm size" },
  { emoji: "🛡️", name: "Crop Protection", text: "Pesticides and bio-protection" },
];

// Fictional demo testimonials. These are NOT real people or real reviews.
export const testimonials = [
  { name: "Demo Farmer A", role: "Paddy grower, Shivamogga", text: "Seeing several buyers compete for my crop is a very different experience from fixed mandi rates." },
  { name: "Demo Buyer B", role: "Grain trader, Bengaluru", text: "Clear grades, harvest dates and bid history make it easy to decide what to buy." },
  { name: "Demo Farmer C", role: "Arecanut grower, Sagara", text: "The assistant answers my questions in Kannada, which makes the platform simple to use." },
];