import React from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import Nav from "./components/Nav";
import BackButton from "./components/BackButton";
import Home from "./pages/Home";
import WhyItMatters from "./pages/WhyItMatters";
import HowItWorks from "./pages/HowItWorks";
import Features from "./pages/Features";
import GetStarted from "./pages/GetStarted";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import AddLand from "./pages/AddLand";
import Dashboard from "./pages/Dashboard";
import OfficerDashboard from "./pages/OfficerDashboard";
import FarmerDetailPage from "./pages/FarmerDetailPage";
import MandiRatesPage from "./pages/MandiRatesPage";
import PestAIPage from "./pages/PestAIPage";
import CarbonCreditsPage from "./pages/CarbonCreditsPage";
import WeatherIrrigationPage from "./pages/WeatherIrrigationPage";
import YieldPredictionPage from "./pages/YieldPredictionPage";
import SeasonTimelinePage from "./pages/SeasonTimelinePage";
import CropPlanner from "./pages/CropPlanner";
import Contact from "./pages/Contact";
import About from "./pages/About";
import HelpCenter from "./pages/HelpCenter";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";

function PageWrap({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export default function App() {
  const location = useLocation();

  return (
    <div className="flex min-h-svh flex-col bg-canvas text-ink dark:bg-abyss dark:text-mist">
      <div className="grain-overlay" aria-hidden="true" />
      <Nav />
      <BackButton />
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<PageWrap><Home /></PageWrap>} />
          <Route path="/why-it-matters" element={<PageWrap><WhyItMatters /></PageWrap>} />
          <Route path="/how-it-works" element={<PageWrap><HowItWorks /></PageWrap>} />
          <Route path="/features" element={<PageWrap><Features /></PageWrap>} />
          <Route path="/get-started" element={<PageWrap><GetStarted /></PageWrap>} />
          <Route path="/login" element={<PageWrap><Login /></PageWrap>} />
          <Route path="/signup" element={<PageWrap><Signup /></PageWrap>} />
          <Route path="/add-land" element={<PageWrap><AddLand /></PageWrap>} />
          <Route path="/dashboard" element={<PageWrap><Dashboard /></PageWrap>} />
          <Route path="/officer-dashboard" element={<PageWrap><OfficerDashboard /></PageWrap>} />
          <Route path="/officer-dashboard/farmer/:id" element={<PageWrap><FarmerDetailPage /></PageWrap>} />
          <Route path="/mandi-rates" element={<PageWrap><MandiRatesPage /></PageWrap>} />
          <Route path="/pest-ai" element={<PageWrap><PestAIPage /></PageWrap>} />
          <Route path="/carbon-credits" element={<PageWrap><CarbonCreditsPage /></PageWrap>} />
          <Route path="/field-intelligence/market-trends" element={<PageWrap><MandiRatesPage /></PageWrap>} />
          <Route path="/field-intelligence/pest-disease" element={<PageWrap><PestAIPage /></PageWrap>} />
          <Route path="/field-intelligence/carbon-credits" element={<PageWrap><CarbonCreditsPage /></PageWrap>} />
          <Route path="/field-intelligence/weather-irrigation" element={<PageWrap><WeatherIrrigationPage /></PageWrap>} />
          <Route path="/field-intelligence/yield-prediction" element={<PageWrap><YieldPredictionPage /></PageWrap>} />
          <Route path="/season-timeline" element={<PageWrap><SeasonTimelinePage /></PageWrap>} />
          <Route path="/crop-planner" element={<PageWrap><CropPlanner /></PageWrap>} />
          <Route path="/contact" element={<PageWrap><Contact /></PageWrap>} />
          <Route path="/about" element={<PageWrap><About /></PageWrap>} />
          <Route path="/help-center" element={<PageWrap><HelpCenter /></PageWrap>} />
          <Route path="/privacy" element={<PageWrap><Privacy /></PageWrap>} />
          <Route path="/terms" element={<PageWrap><Terms /></PageWrap>} />
        </Routes>
      </AnimatePresence>
    </div>
  );
}
