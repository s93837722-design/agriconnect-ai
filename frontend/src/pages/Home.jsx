import Hero from "../components/landing/Hero";
import StatsSection from "../components/landing/StatsSection";
import HowItWorks from "../components/landing/HowItWorks";
import Benefits from "../components/landing/Benefits";
import FeaturedCrops from "../components/landing/FeaturedCrops";
import AiPreview from "../components/landing/AiPreview";
import MarketPreview from "../components/landing/MarketPreview";
import EquipmentPreview from "../components/landing/EquipmentPreview";
import Testimonials from "../components/landing/Testimonials";

export default function Home() {
  return (
    <>
      <Hero />
      <StatsSection />
      <HowItWorks />
      <Benefits />
      <FeaturedCrops />
      <AiPreview />
      <MarketPreview />
      <EquipmentPreview />
      <Testimonials />
    </>
  );
}