// Simulated live Mandi (market) rates. In production this would be an API call
// to a commodity price feed; kept as a deterministic mock so the UI has
// realistic, stable data to render without a backend. `crop` keys are looked
// up against translations[lang].crops for the display name.
export const MANDI_RATES = [
  { crop: "wheat", pricePerMaund: 3120, change: 2.4, risk: "balanced" },
  { crop: "riceBasmati", pricePerMaund: 5480, change: 6.1, risk: "shortage" },
  { crop: "cotton", pricePerMaund: 8650, change: -1.8, risk: "balanced" },
  { crop: "sugarcane", pricePerMaund: 425, change: 0.6, risk: "balanced" },
  { crop: "maize", pricePerMaund: 2340, change: -4.2, risk: "oversupply" },
  { crop: "potato", pricePerMaund: 1580, change: -7.5, risk: "oversupply" },
  { crop: "onion", pricePerMaund: 2890, change: 9.3, risk: "shortage" },
  { crop: "tomato", pricePerMaund: 2210, change: 3.1, risk: "balanced" },
  { crop: "chickpea", pricePerMaund: 10200, change: 3.8, risk: "shortage" },
  { crop: "mustard", pricePerMaund: 4850, change: -2.1, risk: "balanced" },
  { crop: "barley", pricePerMaund: 2680, change: 1.2, risk: "balanced" },
  { crop: "soybean", pricePerMaund: 6420, change: 5.5, risk: "shortage" },
  { crop: "garlic", pricePerMaund: 15800, change: -3.4, risk: "oversupply" },
];
