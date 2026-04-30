export type SupplierStatus = "poor" | "average" | "good";

export interface Supplier {
  id: string;
  name: string;
  shortDelivery: number; // %
  lateDelivery: number; // %
  rejection: number; // %
  pricePremium: number; // %
  score: number; // 0-100
  status: SupplierStatus;
  lossINR: number; // total loss in rupees
  avgLateDays: number;
  category: string;
}

const categories = [
  "Fasteners", "Pipes & Fittings", "Power Tools", "Hand Tools",
  "Electrical", "Paints", "Adhesives", "Safety Gear", "Hardware",
];

function statusFromScore(score: number): SupplierStatus {
  if (score < 50) return "poor";
  if (score < 75) return "average";
  return "good";
}

const worst: Supplier[] = [
  { id: "VS03", name: "Shree Metal Works", shortDelivery: 8, lateDelivery: 14, rejection: 12, pricePremium: 9, score: 38, status: "poor", lossINR: 320000, avgLateDays: 6, category: "Fasteners" },
  { id: "VS12", name: "Krishna Industrial Supplies", shortDelivery: 6, lateDelivery: 11, rejection: 9, pricePremium: 7, score: 46, status: "poor", lossINR: 280000, avgLateDays: 4, category: "Pipes & Fittings" },
  { id: "VS19", name: "Patil Hardware Traders", shortDelivery: 5, lateDelivery: 9, rejection: 7, pricePremium: 6, score: 49, status: "poor", lossINR: 210000, avgLateDays: 3, category: "Power Tools" },
];

// Seeded pseudo-random for stable data
function rand(seed: number) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

const rest: Supplier[] = Array.from({ length: 31 }, (_, i) => {
  const idx = i + 1;
  const id = `VS${String(idx === 3 || idx === 12 || idx === 19 ? idx + 30 : idx).padStart(2, "0")}`;
  const seed = idx * 7.13;
  const score = Math.round(55 + rand(seed) * 40); // 55-95
  const shortDelivery = +(rand(seed + 1) * 4).toFixed(1);
  const lateDelivery = +(rand(seed + 2) * 6).toFixed(1);
  const rejection = +(rand(seed + 3) * 5).toFixed(1);
  const pricePremium = +(rand(seed + 4) * 4 - 1).toFixed(1);
  const lossINR = Math.round(rand(seed + 5) * 150000);
  return {
    id,
    name: [
      "Aggarwal Steel Co", "Mehta Traders", "Bharat Tools", "Ganesh Suppliers",
      "Reliance Hardware", "Maharashtra Metals", "Pune Industrial", "Sahyadri Supply",
      "Deccan Hardware", "Rajdhani Traders", "Shivaji Tools", "Konkan Metal",
      "Western Industrial", "Sangam Suppliers", "Nashik Hardware", "Nilkamal Traders",
      "Apex Industrial", "Vidarbha Metals", "Sai Hardware", "Lakshmi Tools",
      "Trimurti Supplies", "Ashoka Industrial", "Vinayak Traders", "Mauli Hardware",
      "Surya Metal", "Tirupati Tools", "Yashashree Supplies", "Janata Hardware",
      "Shubham Industrial", "Goldline Traders", "Marathon Metals",
    ][i] ?? `Supplier ${idx}`,
    shortDelivery, lateDelivery, rejection, pricePremium, score,
    status: statusFromScore(score),
    lossINR, avgLateDays: Math.round(rand(seed + 6) * 3),
    category: categories[i % categories.length],
  };
});

export const suppliers: Supplier[] = [...worst, ...rest];

export function getSupplier(id: string) {
  return suppliers.find((s) => s.id.toLowerCase() === id.toLowerCase());
}

export const lossBreakdown = [
  { name: "Short Delivery", value: 420000 },
  { name: "Late Delivery", value: 310000 },
  { name: "Quality Returns", value: 260000 },
  { name: "Overpricing", value: 150000 },
];

export function formatINR(n: number) {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)} Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(2)} L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n}`;
}

export function monthlySeries(supplierId: string) {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const years = [2023, 2024, 2025];
  const base = supplierId === "VS03" ? 60 : supplierId === "VS12" ? 65 : supplierId === "VS19" ? 68 : 80;
  const data: { month: string; score: number }[] = [];
  let s = 0;
  for (const y of years) {
    months.forEach((m, i) => {
      const seed = (supplierId.charCodeAt(2) || 1) + s++;
      const score = Math.max(20, Math.min(100, base + Math.sin(seed) * 12 - (s * 0.2)));
      data.push({ month: `${m} ${String(y).slice(2)}`, score: +score.toFixed(1) });
    });
  }
  return data;
}

export function transactions(supplierId: string) {
  const out = [];
  for (let i = 0; i < 10; i++) {
    const seed = (supplierId.charCodeAt(2) || 1) * (i + 1);
    const r = Math.abs(Math.sin(seed));
    out.push({
      date: `2025-${String(((i % 12) + 1)).padStart(2, "0")}-${String((i * 3) % 28 + 1).padStart(2, "0")}`,
      poNumber: `PO-${supplierId}-${1000 + i}`,
      orderedQty: Math.round(100 + r * 500),
      deliveredQty: Math.round((100 + r * 500) * (0.85 + r * 0.1)),
      amount: Math.round(50000 + r * 200000),
      delayDays: Math.round(r * 8),
      status: r > 0.6 ? "Delayed" : r > 0.3 ? "Partial" : "Complete",
    });
  }
  return out;
}
