import { useEffect, useState } from "react";
import { dashboardApi } from "@/lib/services";
import { useAuthStore } from "@/stores/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/PageHeader";
import { CardsSkeleton } from "@/components/Skeletons";
import { apiErrorMessage } from "@/lib/api";
import { toast } from "sonner";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Cell,
} from "recharts";
import { Building2, ShoppingCart, DollarSign, Users } from "lucide-react";
import { fmtCairo, fmtCurrency } from "@/lib/format";

interface KPI {
  label: string;
  value: string | number;
  icon: React.ElementType;
  hint?: string;
}

export default function Dashboard() {
  const { user } = useAuthStore();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const fn = user?.role === "Admin" ? dashboardApi.admin : dashboardApi.sales;
        const { data } = await fn();
        if (mounted) setData(data);
      } catch (e) {
        toast.error(apiErrorMessage(e, "Failed to load dashboard"));
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [user?.role]);

  const isSales = user?.role === "Sales";

  const kpis: KPI[] = isSales
    ? [
        { label: "My Leads", value: data?.myLeads ?? data?.myLeadsCount ?? "—", icon: Building2 },
        { label: "My Open Orders", value: data?.myOpenOrders ?? data?.openOrders ?? "—", icon: ShoppingCart },
        { label: "Today's Tasks", value: data?.todayTasks ?? data?.tasksToday ?? "—", icon: Users },
        { label: "My Revenue (Q)", value: data?.myRevenue != null ? fmtCurrency(data.myRevenue) : "—", icon: DollarSign },
      ]
    : [
        { label: "Companies", value: data?.totalCompanies ?? data?.companiesCount ?? "—", icon: Building2 },
        { label: "Open Orders", value: data?.openOrders ?? data?.ordersCount ?? "—", icon: ShoppingCart },
        { label: "Revenue (this Q)", value: data?.quarterRevenue != null ? fmtCurrency(data.quarterRevenue) : "—", icon: DollarSign },
        { label: "Active Users", value: data?.activeUsers ?? "—", icon: Users },
      ];

  const pipeline =
    data?.pipeline ??
    data?.stages ??
    [
      { stage: "LeadOpportunity", count: 0 },
      { stage: "Qualification", count: 0 },
      { stage: "Demo", count: 0 },
      { stage: "FollowUp", count: 0 },
      { stage: "Proposal", count: 0 },
      { stage: "Negotiation", count: 0 },
      { stage: "ClosedWon", count: 0 },
    ];


  const topSolutions = data?.topSolutions ?? [];
  const recentOrders = data?.recentOrders ?? [];

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${user?.name?.split(" ")[0] ?? ""}`}
        description="Here's what's happening across your pipeline today."
      />

      {loading ? (
        <CardsSkeleton />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map((k) => (
            <Card key={k.label} className="shadow-card">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm text-muted-foreground">{k.label}</div>
                    <div className="text-2xl font-bold mt-1">{k.value}</div>
                  </div>
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                    <k.icon className="h-5 w-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-6">
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="text-base">Pipeline by Stage</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pipeline}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="stage" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 8,
                    }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {pipeline.map((_: unknown, i: number) => (
                      <Cell key={i} fill="hsl(var(--primary))" />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="text-base">Top Solutions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topSolutions} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={120} />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 8,
                    }}
                  />
                  <Bar dataKey="count" radius={[0, 6, 6, 0]} fill="hsl(var(--accent))" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="shadow-card mt-6">
        <CardHeader>
          <CardTitle className="text-base">Recent Orders</CardTitle>
        </CardHeader>
        <CardContent>
          {recentOrders.length === 0 ? (
            <p className="text-sm text-muted-foreground">No recent orders.</p>
          ) : (
            <div className="overflow-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-muted-foreground border-b">
                    <th className="py-2 px-2">Order #</th>
                    <th className="py-2 px-2">Company</th>
                    <th className="py-2 px-2">Status</th>
                    <th className="py-2 px-2">Total</th>
                    <th className="py-2 px-2">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((o: any) => (
                    <tr key={o.id} className="border-b last:border-0">
                      <td className="py-2 px-2 font-medium">{o.orderNumber ?? o.id.slice(0, 8)}</td>
                      <td className="py-2 px-2">{o.companyName ?? "—"}</td>
                      <td className="py-2 px-2">{o.status}</td>
                      <td className="py-2 px-2">{fmtCurrency(o.totalAmount, o.currency)}</td>
                      <td className="py-2 px-2 text-muted-foreground">{fmtCairo(o.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
