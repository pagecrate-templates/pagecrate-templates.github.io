/* ------------------------------------------------------------------
   SITE SETTINGS: edit this file, save, refresh. No build step needed.
   ------------------------------------------------------------------ */
window.SITE = {
  // Contact form. Get a free key at https://web3forms.com and paste it here.
  web3formsKey: "YOUR_WEB3FORMS_ACCESS_KEY",

  // Estimator. Price = square feet x (basePerSqft + siding + roof) + extras.
  // The page shows a range: the total minus and plus `spread`.
  currency: "$",
  basePerSqft: 285,
  spread: 0.08,

  sizes: [
    { id: "2", label: "2 bed", sqft: 1450, length: 7.0 },
    { id: "3", label: "3 bed", sqft: 2150, length: 8.8 },
    { id: "4", label: "4 bed", sqft: 2900, length: 11.0 }
  ],
  // `color` paints the 3D house. `vary` is how much one board differs from the next.
  sidings: [
    { id: "cedar", label: "Clear cedar", color: "#a9743f", vary: 0.16, perSqft: 14 },
    { id: "charred", label: "Charred larch", color: "#2b2c2d", vary: 0.10, perSqft: 19 },
    { id: "white", label: "Painted white", color: "#eceae2", vary: 0.02, perSqft: 0 },
    { id: "spruce", label: "Spruce green", color: "#3f5b50", vary: 0.05, perSqft: 3 }
  ],
  roofs: [
    { id: "graphite", label: "Graphite steel", color: "#3b4145", perSqft: 0 },
    { id: "zinc", label: "Natural zinc", color: "#9aa5a9", perSqft: 9 },
    { id: "rust", label: "Weathering steel", color: "#8a4a2c", perSqft: 6 }
  ],
  extras: [
    { id: "porch", label: "Covered porch", price: 24000 },
    { id: "garage", label: "Two-car garage", price: 58000 },
    { id: "solar", label: "Solar roof, 8 kW", price: 21000 }
  ],

  // What the house looks like when the page opens.
  start: { size: "3", siding: "cedar", roof: "graphite", extras: ["porch", "garage"] },

  // Colours of the model and the sky behind it.
  scene: {
    ground: "#8d9f7d", groundEdge: "#c9a87a", conifer: "#33564a", accentTree: "#e8b21c",
    accent: "#ffc61a", concrete: "#c3c6c4", timber: "#dcb27c", card: "#f3f2ec", frame: "#25292b",
    sky: { dawn: "#c9cfd6", noon: "#c6d8dd", gold: "#d3d6cf", sunset: "#d6b7a2", dusk: "#1c2c38" }
  }
};
