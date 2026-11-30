import { Routes, Route } from "react-router-dom";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import DashboardLayout from "./components/layout/DashboardLayout";
import Home from "./pages/Home";
import ComingSoon from "./pages/ComingSoon";
import DemoLogin from "./pages/DemoLogin";
import DashboardPlaceholder from "./pages/DashboardPlaceholder";

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/auth" element={<DemoLogin />} />
          <Route path="/marketplace" element={<ComingSoon title="Crop Marketplace" phase="Phase 5" />} />
          <Route path="/equipment" element={<ComingSoon title="Equipment Marketplace" phase="Phase 7" />} />
          <Route path="/market-intelligence" element={<ComingSoon title="Market Intelligence" phase="Phase 9" />} />
          <Route path="/ai-assistant" element={<ComingSoon title="AI Assistant" phase="Phase 9" />} />

          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<DashboardPlaceholder title="Dashboard" phase="Phase 4" />} />
            <Route path="/my-crops" element={<DashboardPlaceholder title="My Crops" phase="Phase 5" />} />
            <Route path="/my-bids" element={<DashboardPlaceholder title="My Bids" phase="Phase 6" />} />
            <Route path="/wallet" element={<DashboardPlaceholder title="Wallet" phase="Phase 8" />} />
            <Route path="/rewards" element={<DashboardPlaceholder title="Rewards" phase="Phase 8" />} />
            <Route path="/notifications" element={<DashboardPlaceholder title="Notifications" phase="Phase 4" />} />
            <Route path="/profile" element={<DashboardPlaceholder title="Profile" phase="Phase 4" />} />
          </Route>

          <Route path="*" element={<ComingSoon title="Page not found" phase="" />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}