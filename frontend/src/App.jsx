import { Routes, Route } from "react-router-dom";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import DashboardLayout from "./components/layout/DashboardLayout";
import Home from "./pages/Home";
import ComingSoon from "./pages/ComingSoon";
import AuthPage from "./pages/AuthPage";
import DashboardPlaceholder from "./pages/DashboardPlaceholder";
import DashboardHome from "./pages/DashboardHome";
import Notifications from "./pages/Notifications";
import Profile from "./pages/Profile";
import Marketplace from "./pages/Marketplace";
import CropDetail from "./pages/CropDetail";
import MyCrops from "./pages/MyCrops";
import MyBids from "./pages/MyBids";
import Equipment from "./pages/Equipment";
import EquipmentDetail from "./pages/EquipmentDetail";

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/marketplace" element={<Marketplace />} />
          <Route path="/marketplace/:id" element={<CropDetail />} />
          <Route path="/equipment" element={<Equipment />} />
          <Route path="/equipment/:id" element={<EquipmentDetail />} />
          <Route path="/market-intelligence" element={<ComingSoon title="Market Intelligence" phase="Phase 9" />} />
          <Route path="/ai-assistant" element={<ComingSoon title="AI Assistant" phase="Phase 9" />} />

          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<DashboardHome />} />
            <Route path="/my-crops" element={<MyCrops />} />
            <Route path="/my-bids" element={<MyBids />} />
            <Route path="/wallet" element={<DashboardPlaceholder title="Wallet" phase="Phase 8" />} />
            <Route path="/rewards" element={<DashboardPlaceholder title="Rewards" phase="Phase 8" />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/profile" element={<Profile />} />
          </Route>

          <Route path="*" element={<ComingSoon title="Page not found" phase="" />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}