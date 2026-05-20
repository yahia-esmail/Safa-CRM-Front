import { useEffect, useState } from "react";
import { superAdminApi } from "@/lib/services";
import { apiErrorMessage } from "@/lib/api";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function SaDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await superAdminApi.dashboard();
        setData(res.data);
      } catch (e) {
        toast.error(apiErrorMessage(e));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading)
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );

  const kpis = [
    { label: "Total Tenants", value: data?.totalTenants ?? 0 },
    { label: "Active Tenants", value: data?.activeTenants ?? 0 },
    { label: "MRR (USD)", value: data?.mrr ?? 0 },
    { label: "Active Plans", value: data?.activePlans ?? 0 },
  ];

  return (
    <div>
      <PageHeader title="SuperAdmin Dashboard" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k) => (
          <Card key={k.label}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm text-muted-foreground">{k.label}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-semibold">{k.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
