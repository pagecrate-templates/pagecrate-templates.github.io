/* SETTINGS. Change the values, keep the names on the left, then save and refresh the page.
   The words on the page are in index.html. */
window.SHOP = {
  name: "Halfpast",                 // printed on the bag
  currency: "$",
  start: 10.75,                     // where the roast stops when the page opens, in minutes (10.75 = 10:45)

  // Your roast levels. "from" is in minutes. Nothing before firstCrack can be ordered.
  firstCrack: 9.5,
  roasts: [
    { from: 0,     name: "Raw",        says: "Smells of hay. Hard enough to break a tooth." },
    { from: 5,     name: "Yellow",     says: "Smells of toast, tastes of grass. Keep going." },
    { from: 9.5,   name: "Light",      says: "Just past the first crack. Bright, like biting an apple." },
    { from: 10.5,  name: "Medium",     says: "Caramel and toasted nuts. Most people stop here." },
    { from: 12,    name: "Dark",       says: "Cocoa and a little smoke. Stands up to milk." },
    { from: 13.25, name: "Very dark",  says: "Oily, smoky, bitter in a good way. The last stop we sell." }
  ],
  // The quick buttons under the clock. "at" is in minutes. Empty the list to leave them out: quick: []
  quick: [{ name: "Light", at: 10 }, { name: "Medium", at: 11 }, { name: "Dark", at: 12.5 }],
  // Bean temperature during a roast: [minutes, degrees Fahrenheit]
  curve: [[0, 380], [1.3, 195], [3, 262], [5, 320], [7.5, 362], [9.5, 385], [11, 409], [13, 435], [14, 450]],
  // Page colour during a roast: [minutes, colour]
  page: [[0, "#C6CFA6"], [4.5, "#F3D36B"], [8, "#F2B25A"], [9.5, "#EB9850"], [10.75, "#E07F45"], [11.5, "#CD6A3B"], [11.75, "#823A22"], [12.4, "#6B3220"], [14, "#22120D"]],

  // Your beans. "price" is for the first size below. taste: light, medium, dark.
  beans: [
    { name: "Guji, Ethiopia",    how: "Washed, 2,100 m",   price: 21, taste: ["Lemon, jasmine", "Peach, black tea", "Dried fruit, cocoa"] },
    { name: "Huila, Colombia",   how: "Washed, 1,750 m",   price: 18, taste: ["Red apple, honey", "Caramel, orange", "Dark chocolate, walnut"] },
    { name: "Kerinci, Sumatra",  how: "Wet-hulled, 1,500 m", price: 19, taste: ["Green herbs, grapefruit", "Cedar, brown sugar", "Molasses, pipe tobacco"] }
  ],
  // "times" multiplies the price above
  sizes: [{ name: "12 oz", times: 1 }, { name: "2 lb", times: 2.4 }, { name: "5 lb", times: 5.5 }],
  // "off" is a discount in percent
  often: [{ name: "Just once", off: 0 }, { name: "Every 2 weeks", off: 10 }, { name: "Every 4 weeks", off: 10 }],
  bags: [{ name: "White", colour: "#F3EADB" }, { name: "Kraft", colour: "#C39363" }, { name: "Black", colour: "#2A2624" }],
  // size: 0 coarse, 1 medium, 2 medium-fine, 3 fine. whole: true leaves the beans alone.
  grinds: [
    { name: "Whole bean",   says: "Best if you have a grinder. They keep for six weeks.", whole: true },
    { name: "French press", says: "Coarse, like sea salt. Steep four minutes.", size: 0 },
    { name: "Drip machine", says: "Medium, like dry sand.", size: 1 },
    { name: "Pour-over",    says: "A little finer. Three minutes, start to finish.", size: 2 },
    { name: "Espresso",     says: "Fine, like table salt. Use it within a week.", size: 3 }
  ]
};
