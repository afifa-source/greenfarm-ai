// Simulated Gemini Vision pest/disease results. A real integration would send
// the uploaded photo to a vision model; here we deterministically pick a
// result so the diagnostic flow can be demoed end-to-end without an API key.
export const PEST_RESULTS = [
  { key: "leafBlight", confidence: 92, severity: "moderate" },
  { key: "aphids", confidence: 87, severity: "low" },
  { key: "powderyMildew", confidence: 95, severity: "high" },
  { key: "healthy", confidence: 98, severity: "none" },
];

export function diagnoseFromFile(file) {
  const idx = Math.abs(hashString(file.name + file.size)) % PEST_RESULTS.length;
  return PEST_RESULTS[idx];
}

function hashString(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h << 5) - h + s.charCodeAt(i);
    h |= 0;
  }
  return h;
}
