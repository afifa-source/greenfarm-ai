import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function BackButton() {
  const navigate = useNavigate();
  const location = useLocation();

  // Home has no back destination; the farmer detail page already has its
  // own explicit "Back to Farmers" link, so the floating one would be a
  // redundant second back button stacked on top of it.
  const hideOn = location.pathname === "/" || /^\/officer-dashboard\/farmer\//.test(location.pathname);
  if (hideOn) return null;

  // On the officer's own landing page there's no meaningful "previous page"
  // to go back to (it's usually the first screen after login) — so instead
  // of an unpredictable browser-history jump, this arrow opens the "Add a
  // Farmer" form, the page's main action.
  const isOfficerHome = location.pathname === "/officer-dashboard";

  // Every "Your Field Intelligence" detail page (market trends, pest AI,
  // carbon credits, weather/irrigation, yield prediction) was launched from
  // the field results page, not from whatever the browser happened to
  // visit before that — so back always returns there, not to browser -1.
  const isFieldIntelligence = location.pathname.startsWith("/field-intelligence/");

  function handleClick() {
    if (isOfficerHome) {
      navigate("/officer-dashboard", { state: { openAddFarmer: true } });
    } else if (location.pathname === "/login") {
      navigate("/");
    } else if (isFieldIntelligence) {
      navigate("/add-land", { state: { showResults: true } });
    } else {
      navigate(-1);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="Back"
      className="fixed left-4 top-20 z-40 grid size-10 place-items-center rounded-full border border-ink/15 bg-white/90 text-ink shadow-md backdrop-blur-md transition-all hover:-translate-x-0.5 hover:border-harvest hover:text-harvest dark:border-white/15 dark:bg-abyss-2/90 dark:text-mist sm:left-6"
    >
      <ArrowLeft size={17} />
    </button>
  );
}
