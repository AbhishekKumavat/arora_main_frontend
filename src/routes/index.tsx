import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, TrendingDown, AlertTriangle, IndianRupee, CheckCircle, XCircle } from "lucide-react";
import { fetchDashboard, formatINR } from "@/lib/api";
import { useState, useEffect } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — Arora Traders" },
      { name: "description", content: "Procurement KPIs, supplier risk, and loss breakdown." },
    ],
  }),
  component: Dashboard,
});

const stats = [
  { label: "Total Suppliers", value: "34", icon: Building2, tone: "text-primary" },
  { label: "Monthly Procurement", value: "₹70–85 L", icon: IndianRupee, tone: "text-primary" },
  { label: "Estimated Annual Loss", value: "₹8–12 L", icon: TrendingDown, tone: "text-destructive" },
  { label: "Suppliers At Risk", value: "3", icon: AlertTriangle, tone: "text-accent" },
];

const PIE_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-5)", "var(--chart-4)"];

function Dashboard() {
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [apiConnected, setApiConnected] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const data = await fetchDashboard();
        setDashboardData(data);
        setApiConnected(true);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load data");
        setApiConnected(false);
        console.error("Dashboard load error:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="p-4 md:p-6 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 md:p-6 space-y-6">
        <Card className="border-destructive">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <XCircle className="h-6 w-6 text-destructive" />
              <div>
                <h2 className="text-lg font-semibold text-destructive">API Connection Error</h2>
                <p className="text-sm text-muted-foreground mt-1">{error}</p>
                <p className="text-xs text-muted-foreground mt-2">
                  Make sure the backend server is running on http://localhost:8000
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!dashboardData) return null;

  const stats = [
    { label: "Total Suppliers", value: dashboardData.total_suppliers.toString(), icon: Building2, tone: "text-primary" },
    { label: "Monthly Procurement", value: dashboardData.monthly_procurement, icon: IndianRupee, tone: "text-primary" },
    { label: "Estimated Annual Loss", value: dashboardData.estimated_annual_loss_formatted, icon: TrendingDown, tone: "text-destructive" },
    { label: "Suppliers At Risk", value: dashboardData.suppliers_at_risk.toString(), icon: AlertTriangle, tone: "text-accent" },
  ];

  const worst = dashboardData.top5_worst_suppliers.map((s: any) => ({
    name: s.supplier_id,
    loss: s.total_loss,
    fullName: s.supplier_name,
  }));

  const lossBreakdown = [
    { name: "Short Delivery", value: dashboardData.loss_breakdown.short_delivery.amount },
    { name: "Customer Returns", value: dashboardData.loss_breakdown.customer_returns.amount },
    { name: "Price Overcharging", value: dashboardData.loss_breakdown.price_overcharging.amount },
  ];

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Arora Traders</h1>
            <p className="text-sm text-muted-foreground">Supplier intelligence overview · Pune, India</p>
          </div>
          <div className="flex items-center gap-2">
            {apiConnected ? (
              <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-green-100 dark:bg-green-900">
                <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                <span className="text-xs font-medium text-green-700 dark:text-green-300">API Connected</span>
              </div>
            ) : (
              <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-red-100 dark:bg-red-900">
                <XCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
                <span className="text-xs font-medium text-red-700 dark:text-red-300">API Disconnected</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {s.label}
                </span>
                <s.icon className={`h-4 w-4 ${s.tone}`} />
              </div>
              <div className="mt-2 text-2xl font-bold text-foreground">{s.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-base">Top 5 Worst Suppliers by Loss (₹)</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={worst} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} tickFormatter={(v) => `₹${(v / 100000).toFixed(1)}L`} />
                <Tooltip
                  formatter={(v: number) => formatINR(v)}
                  labelFormatter={(l) => worst.find((w) => w.name === l)?.fullName ?? l}
                  contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8 }}
                />
                <Bar dataKey="loss" fill="var(--accent)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Loss Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={lossBreakdown} dataKey="value" nameKey="name" innerRadius={45} outerRadius={85} paddingAngle={2}>
                  {lossBreakdown.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v: number) => formatINR(v)}
                  contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8 }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Quick actions</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Link to="/scorecard" className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
            View Scorecard
          </Link>
          <Link to="/recommendations" className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-foreground hover:opacity-90">
            See Recommendations
          </Link>
          <Link to="/brief" className="rounded-md border border-border bg-card px-4 py-2 text-sm font-medium hover:bg-secondary">
            Open Negotiation Brief
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
