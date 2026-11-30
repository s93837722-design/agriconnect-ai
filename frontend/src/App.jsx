import { Routes, Route } from "react-router-dom";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import Home from "./pages/Home";
import ComingSoon from "./pages/ComingSoon";

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/auth" element={<ComingSoon title="Login / Signup" phase="Phase 3" />} />
          <Route path="/marketplace" element={<ComingSoon title="Crop Marketplace" phase="Phase 5" />} />
          <Route path="/equipment" element={<ComingSoon title="Equipment Marketplace" phase="Phase 7" />} />
          <Route path="/market-intelligence" element={<ComingSoon title="Market Intelligence" phase="Phase 9" />} />
          <Route path="/ai-assistant" element={<ComingSoon title="AI Assistant" phase="Phase 9" />} />
          <Route path="*" element={<ComingSoon title="Page not found" phase="" />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}