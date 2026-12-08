// The member's year in numbers. Scene texts refer to these values with {placeholders}.
const year = 2026;

export const yearContent = {
  year,
  nextYear: year + 1,
  firstPurchase: { item: "Denimjakke", date: `12. januar ${year}`, comment: "I var meant to be 😍" },
  fastestSale: { item: "Blå jeans", time: "3 min." },
  hit: { likes: 219 },
  personality: { name: "Vindueshopperen", lines: ["Du elsker at kigge.", "Købet kan vente."] },
  favorites: { total: 83, bought: 2, topCount: 17, topItem: "denimjakker" },
  liked: { item: "sort læderjakke", others: 219 },
  almostBought: "JBL høretelefoner",
  firstListing: { item: "Stribet striktrøje", year: 2023 },
};

export function fillText(template, content) {
  return template.replace(/\{([\w.]+)\}/g, (match, path) => path.split(".").reduce((value, key) => value?.[key], content) ?? match);
}
