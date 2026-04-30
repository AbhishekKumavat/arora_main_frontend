import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { suppliers, type SupplierStatus } from "@/lib/suppliers";
import { ChevronRight } from "lucide-react";

export const Route = createFileRoute("/scorecard")({
  head: () => ({
    meta: [
      { title: "Supplier Scorecard — Arora Traders" },
      { name: "description", content: "Performance scorecard for all 34 suppliers." },
    ],
  }),
  component: Scorecard,
});

const statusStyles: Record<SupplierStatus, { row: string; badge: string; label: string }> = {
  poor: { row: "bg-destructive/5 hover:bg-destructive/10", badge: "bg-destructive text-destructive-foreground", label: "Poor" },
  average: { row: "bg-warning/5 hover:bg-warning/10", badge: "bg-warning text-warning-foreground", label: "Average" },
  good: { row: "bg-success/5 hover:bg-success/10", badge: "bg-success text-success-foreground", label: "Good" },
};

function Scorecard() {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<string>("all");

  const filtered = useMemo(() => {
    return suppliers.filter((s) => {
      const matchQ = !q || s.name.toLowerCase().includes(q.toLowerCase()) || s.id.toLowerCase().includes(q.toLowerCase());
      const matchS = status === "all" || s.status === status;
      return matchQ && matchS;
    });
  }, [q, status]);

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Supplier Scorecard</h1>
        <p className="text-sm text-muted-foreground">All 34 suppliers ranked by performance.</p>
      </div>

      <Card>
        <CardContent className="p-4 flex flex-col sm:flex-row gap-3">
          <Input placeholder="Search by ID or name..." value={q} onChange={(e) => setQ(e.target.value)} className="sm:max-w-xs" />
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="sm:w-48"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All status</SelectItem>
              <SelectItem value="poor">Poor (&lt;50)</SelectItem>
              <SelectItem value="average">Average (50–75)</SelectItem>
              <SelectItem value="good">Good (&gt;75)</SelectItem>
            </SelectContent>
          </Select>
          <div className="ml-auto text-sm text-muted-foreground self-center">
            {filtered.length} of {suppliers.length} suppliers
          </div>
        </CardContent>
      </Card>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-secondary/50 text-left">
                <th className="px-4 py-3 font-semibold">ID</th>
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold text-right">Short Del %</th>
                <th className="px-4 py-3 font-semibold text-right">Late Del %</th>
                <th className="px-4 py-3 font-semibold text-right">Rejection %</th>
                <th className="px-4 py-3 font-semibold text-right">Price Premium %</th>
                <th className="px-4 py-3 font-semibold text-right">Score</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => {
                const st = statusStyles[s.status];
                return (
                  <tr key={s.id} className={`border-b transition-colors ${st.row}`}>
                    <td className="px-4 py-3 font-mono font-medium">{s.id}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium">{s.name}</div>
                      <div className="text-xs text-muted-foreground">{s.category}</div>
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">{s.shortDelivery}%</td>
                    <td className="px-4 py-3 text-right tabular-nums">{s.lateDelivery}%</td>
                    <td className="px-4 py-3 text-right tabular-nums">{s.rejection}%</td>
                    <td className="px-4 py-3 text-right tabular-nums">{s.pricePremium}%</td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums">{s.score}</td>
                    <td className="px-4 py-3">
                      <Badge className={st.badge}>{st.label}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Link to="/supplier/$id" params={{ id: s.id }} className="inline-flex items-center text-primary hover:text-accent">
                        View <ChevronRight className="h-4 w-4" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={9} className="px-4 py-12 text-center text-muted-foreground">No suppliers match your filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
