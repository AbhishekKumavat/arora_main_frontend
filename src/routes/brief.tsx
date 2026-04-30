import { createFileRoute } from "@tanstack/react-router";
import { Printer, Building2 } from "lucide-react";
import { formatINR, getSupplier } from "@/lib/suppliers";

export const Route = createFileRoute("/brief")({
  head: () => ({ meta: [{ title: "Negotiation Brief — Arora Traders" }] }),
  component: Brief,
});

function Brief() {
  const s = getSupplier("VS03")!;
  const today = new Date().toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" });
  const meeting = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" });

  const impact = [
    { item: "Short delivery shortfall", amount: Math.round(s.lossINR * 0.4) },
    { item: "Late delivery penalties & holding cost", amount: Math.round(s.lossINR * 0.3) },
    { item: "Quality rejection & rework", amount: Math.round(s.lossINR * 0.2) },
    { item: "Price premium vs market", amount: Math.round(s.lossINR * 0.1) },
  ];
  const total = impact.reduce((a, b) => a + b.amount, 0);

  return (
    <div className="bg-muted min-h-screen">
      <div className="no-print sticky top-14 z-10 bg-card border-b px-4 py-3 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">Negotiation Brief</h1>
          <p className="text-xs text-muted-foreground">Printable A4 · Black & white formal layout</p>
        </div>
        <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
          <Printer className="h-4 w-4" /> Print / Export PDF
        </button>
      </div>

      <div className="mx-auto my-6 bg-white text-black shadow print:shadow-none print:my-0 max-w-[210mm] p-10 print:p-12 leading-relaxed">
        {/* Header */}
        <div className="flex items-start justify-between border-b-2 border-black pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center border-2 border-black">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <div className="text-xl font-bold">ARORA TRADERS</div>
              <div className="text-xs uppercase tracking-widest">Hardware Wholesale · Pune</div>
            </div>
          </div>
          <div className="text-right text-xs">
            <div className="font-semibold">CONFIDENTIAL</div>
            <div>Date: {today}</div>
            <div>Ref: NB/{s.id}/2026</div>
          </div>
        </div>

        <h2 className="mt-8 text-2xl font-bold uppercase">Supplier Negotiation Brief</h2>
        <div className="mt-2 grid grid-cols-2 gap-4 text-sm border border-black p-4">
          <div><span className="font-semibold">Supplier:</span> {s.name} ({s.id})</div>
          <div><span className="font-semibold">Category:</span> {s.category}</div>
          <div><span className="font-semibold">Meeting Date:</span> {meeting}</div>
          <div><span className="font-semibold">Period Reviewed:</span> FY 2023–2025</div>
        </div>

        {/* Section 1 */}
        <section className="mt-6">
          <h3 className="text-base font-bold uppercase border-b border-black pb-1">1. Performance Summary</h3>
          <ul className="mt-3 list-disc pl-6 text-sm space-y-1.5">
            <li>Overall scorecard rating of <strong>{s.score}/100</strong> — classified as <strong>Poor</strong>, ranking in the bottom 3 of our 34 active suppliers.</li>
            <li>Persistent <strong>{s.shortDelivery}% short delivery</strong> rate and an average <strong>{s.avgLateDays}-day delay</strong> on dispatched orders, disrupting our downstream commitments.</li>
            <li>Quality rejection at <strong>{s.rejection}%</strong> and pricing <strong>{s.pricePremium}%</strong> above prevailing Pune market benchmarks.</li>
          </ul>
        </section>

        {/* Section 2 */}
        <section className="mt-6">
          <h3 className="text-base font-bold uppercase border-b border-black pb-1">2. Financial Impact (₹)</h3>
          <table className="mt-3 w-full text-sm border border-black">
            <thead>
              <tr className="border-b border-black bg-black text-white">
                <th className="text-left px-3 py-2">Loss Category</th>
                <th className="text-right px-3 py-2">Amount (₹)</th>
              </tr>
            </thead>
            <tbody>
              {impact.map((r) => (
                <tr key={r.item} className="border-b border-black/30">
                  <td className="px-3 py-2">{r.item}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{r.amount.toLocaleString("en-IN")}</td>
                </tr>
              ))}
              <tr className="font-bold border-t-2 border-black">
                <td className="px-3 py-2">Total estimated loss</td>
                <td className="px-3 py-2 text-right tabular-nums">{total.toLocaleString("en-IN")} ({formatINR(total)})</td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* Section 3 */}
        <section className="mt-6">
          <h3 className="text-base font-bold uppercase border-b border-black pb-1">3. Our Demands</h3>
          <ol className="mt-3 list-decimal pl-6 text-sm space-y-1.5">
            <li>Immediate <strong>5% price reduction</strong> on the current rate card, aligned with prevailing market.</li>
            <li>Guaranteed <strong>≥ 98% order fill rate</strong> with written penalty clause for shortfalls.</li>
            <li>On-time delivery SLA of <strong>≤ 2 days deviation</strong>, with 1% penalty for each additional day.</li>
            <li>Quality rejection cap at <strong>2%</strong>, with full credit note for rejected lots.</li>
            <li>Quarterly business review with shared scorecard transparency.</li>
          </ol>
        </section>

        {/* Section 4 */}
        <section className="mt-6">
          <h3 className="text-base font-bold uppercase border-b border-black pb-1">4. Market Comparison</h3>
          <table className="mt-3 w-full text-sm border border-black">
            <thead>
              <tr className="border-b border-black bg-black text-white">
                <th className="text-left px-3 py-2">Parameter</th>
                <th className="text-right px-3 py-2">{s.id}</th>
                <th className="text-right px-3 py-2">Market Avg</th>
                <th className="text-right px-3 py-2">Best in Panel</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-black/30"><td className="px-3 py-2">Short delivery %</td><td className="text-right px-3 py-2">{s.shortDelivery}%</td><td className="text-right px-3 py-2">2.5%</td><td className="text-right px-3 py-2">0.8%</td></tr>
              <tr className="border-b border-black/30"><td className="px-3 py-2">Late delivery %</td><td className="text-right px-3 py-2">{s.lateDelivery}%</td><td className="text-right px-3 py-2">4.0%</td><td className="text-right px-3 py-2">1.2%</td></tr>
              <tr className="border-b border-black/30"><td className="px-3 py-2">Rejection %</td><td className="text-right px-3 py-2">{s.rejection}%</td><td className="text-right px-3 py-2">3.0%</td><td className="text-right px-3 py-2">0.9%</td></tr>
              <tr><td className="px-3 py-2">Price premium vs market</td><td className="text-right px-3 py-2">+{s.pricePremium}%</td><td className="text-right px-3 py-2">0%</td><td className="text-right px-3 py-2">−2%</td></tr>
            </tbody>
          </table>
        </section>

        <div className="mt-10 grid grid-cols-2 gap-12 text-sm">
          <div>
            <div className="border-t border-black pt-2">Procurement Head, Arora Traders</div>
          </div>
          <div>
            <div className="border-t border-black pt-2">Authorised Representative, {s.name}</div>
          </div>
        </div>

        <p className="mt-8 text-[10px] text-center uppercase tracking-widest">— End of Brief —</p>
      </div>
    </div>
  );
}
