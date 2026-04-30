import { createFileRoute, Link, notFound, useRouter } from "@tanstack/react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { ArrowLeft, FileText, IndianRupee, Clock, AlertCircle, TrendingUp } from "lucide-react";
import { getSupplier, monthlySeries, transactions, formatINR } from "@/lib/suppliers";

export const Route = createFileRoute("/supplier/$id")({
  head: ({ params }) => ({
    meta: [{ title: `${params.id} — Supplier Detail` }],
  }),
  loader: ({ params }) => {
    const s = getSupplier(params.id);
    if (!s) {
      throw notFound();
    }
    const supplier = s;
    return { supplier };
  },
  errorComponent: ({ error, reset }) => {
    const router = useRouter();
    return (
      <div className="p-8">
        <p className="text-destructive">{error.message}</p>
        <button className="mt-3 rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground" onClick={() => { router.invalidate(); reset(); }}>
          Retry
        </button>
      </div>
    );
  },
  notFoundComponent: () => (
    <div className="p-8 text-center">
      <h1 className="text-2xl font-bold">Supplier not found</h1>
      <Link to="/scorecard" className="mt-4 inline-block text-primary hover:text-accent">Back to scorecard</Link>
    </div>
  ),
  component: Detail,
});

function Detail() {
  const data = Route.useLoaderData() as { supplier: ReturnType<typeof getSupplier> & object };
  const s = data.supplier;
  const series = monthlySeries(s.id);
  const txns = transactions(s.id);

  const cards = [
    { label: "Short Delivery Loss", value: formatINR(Math.round(s.lossINR * 0.4)), icon: IndianRupee, tone: "text-destructive" },
    { label: "Late Delivery Incidents", value: `${Math.round(s.lateDelivery * 3)} this year`, icon: Clock, tone: "text-warning-foreground" },
    { label: "Quality Rejection", value: `${s.rejection}%`, icon: AlertCircle, tone: "text-destructive" },
    { label: "Price vs Market", value: `+${s.pricePremium}% (₹${(s.pricePremium * 8500).toFixed(0)}/order)`, icon: TrendingUp, tone: "text-accent" },
  ];

  return (
    <div className="p-4 md:p-6 space-y-6">
      <Link to="/scorecard" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4 mr-1" /> Back to scorecard
      </Link>

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">{s.name}</h1>
            <Badge variant="outline" className="font-mono">{s.id}</Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-1">{s.category} · Score {s.score}/100</p>
        </div>
        <Link to="/brief" className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground hover:opacity-90">
          <FileText className="h-4 w-4" /> Generate Negotiation Brief
        </Link>
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Card key={c.label}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{c.label}</span>
                <c.icon className={`h-4 w-4 ${c.tone}`} />
              </div>
              <div className="mt-2 text-xl font-bold">{c.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Monthly Performance — Last 3 Years</CardTitle></CardHeader>
        <CardContent className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={series} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="month" stroke="var(--muted-foreground)" fontSize={11} interval={5} />
              <YAxis stroke="var(--muted-foreground)" fontSize={12} domain={[0, 100]} />
              <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8 }} />
              <Line type="monotone" dataKey="score" stroke="var(--accent)" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">Recent Transactions</CardTitle></CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-secondary/50 text-left">
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">PO Number</th>
                  <th className="px-4 py-3 text-right">Ordered</th>
                  <th className="px-4 py-3 text-right">Delivered</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3 text-right">Delay (days)</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {txns.map((t) => (
                  <tr key={t.poNumber} className="border-b">
                    <td className="px-4 py-3">{t.date}</td>
                    <td className="px-4 py-3 font-mono">{t.poNumber}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{t.orderedQty}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{t.deliveredQty}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{formatINR(t.amount)}</td>
                    <td className="px-4 py-3 text-right tabular-nums">{t.delayDays}</td>
                    <td className="px-4 py-3">
                      <Badge variant={t.status === "Complete" ? "default" : t.status === "Delayed" ? "destructive" : "secondary"}>
                        {t.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
