import { createFileRoute, Link } from "@tanstack/react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Circle } from "lucide-react";
import { formatINR } from "@/lib/suppliers";

export const Route = createFileRoute("/recommendations")({
  head: () => ({ meta: [{ title: "Recommendations — Arora Traders" }] }),
  component: Recommendations,
});

type Light = "red" | "yellow" | "green";
const lightStyles: Record<Light, { dot: string; label: string; tone: string }> = {
  red: { dot: "fill-destructive text-destructive", label: "Replace", tone: "border-destructive/40 bg-destructive/5" },
  yellow: { dot: "fill-warning text-warning", label: "Monitor", tone: "border-warning/40 bg-warning/5" },
  green: { dot: "fill-success text-success", label: "Keep", tone: "border-success/40 bg-success/5" },
};

const recos: Array<{
  id: string; name: string; light: Light; loss: number; reasons: string[]; alternative: string; altDetail: string;
}> = [
  {
    id: "VS03", name: "Shree Metal Works", light: "red", loss: 320000,
    reasons: ["8% short delivery — highest in panel", "12% rejection rate, 4× market avg", "Price 9% above Pune market"],
    alternative: "Aggarwal Steel Co (VS01)",
    altDetail: "Score 88, 0.9% rejection, on-market pricing, comparable category coverage.",
  },
  {
    id: "VS12", name: "Krishna Industrial Supplies", light: "red", loss: 280000,
    reasons: ["6% short delivery on critical SKUs", "Avg 4-day late dispatch", "9% rejection — disrupts site delivery"],
    alternative: "Bharat Tools (VS04)",
    altDetail: "Score 84, consistent 99% fill rate over 18 months.",
  },
  {
    id: "VS19", name: "Patil Hardware Traders", light: "yellow", loss: 210000,
    reasons: ["Recent improvement trend in last quarter", "Still 7% rejection on power tools line", "Pricing 6% above market"],
    alternative: "Maharashtra Metals (VS06)",
    altDetail: "Score 81, willing to lock-in 12-month pricing contract.",
  },
];

function Recommendations() {
  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Recommendations</h1>
        <p className="text-sm text-muted-foreground">3 suppliers flagged for replacement or close monitoring · combined loss {formatINR(recos.reduce((a, r) => a + r.loss, 0))}.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {recos.map((r) => {
          const ls = lightStyles[r.light];
          return (
            <Card key={r.id} className={`border-2 ${ls.tone}`}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">{r.name}</CardTitle>
                    <Badge variant="outline" className="font-mono mt-1">{r.id}</Badge>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <div className="flex flex-col gap-1 rounded-md border bg-card p-1.5">
                      <Circle className={`h-3 w-3 ${r.light === "red" ? lightStyles.red.dot : "fill-muted text-muted"}`} />
                      <Circle className={`h-3 w-3 ${r.light === "yellow" ? lightStyles.yellow.dot : "fill-muted text-muted"}`} />
                      <Circle className={`h-3 w-3 ${r.light === "green" ? lightStyles.green.dot : "fill-muted text-muted"}`} />
                    </div>
                    <span className="text-[10px] font-semibold uppercase tracking-wide">{ls.label}</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-xs font-semibold uppercase text-muted-foreground">Loss caused</div>
                  <div className="text-2xl font-bold text-destructive">{formatINR(r.loss)}</div>
                </div>

                <div>
                  <div className="text-xs font-semibold uppercase text-muted-foreground mb-1">Why replace</div>
                  <ul className="text-sm space-y-1 list-disc pl-5">
                    {r.reasons.map((x) => <li key={x}>{x}</li>)}
                  </ul>
                </div>

                <div className="rounded-md border bg-card p-3">
                  <div className="text-xs font-semibold uppercase text-muted-foreground">Suggested alternative</div>
                  <div className="font-medium mt-0.5">{r.alternative}</div>
                  <div className="text-xs text-muted-foreground mt-1">{r.altDetail}</div>
                </div>

                <div className="flex gap-2">
                  <Link to="/supplier/$id" params={{ id: r.id }} className="flex-1 inline-flex items-center justify-center rounded-md border border-border bg-card px-3 py-2 text-sm font-medium hover:bg-secondary">
                    View detail
                  </Link>
                  <Link to="/brief" className="flex-1 inline-flex items-center justify-center gap-1 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
                    Brief <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">3-year panel loss summary</CardTitle></CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Cumulative loss attributed to underperforming suppliers over FY 2023–2025: <strong className="text-foreground">₹11.4 Lakhs</strong>.
            Replacing VS03 and VS12 alone is projected to recover ~₹6 L annually.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
