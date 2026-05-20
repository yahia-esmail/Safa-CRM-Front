import { useEffect, useState } from "react";
import { ratesApi } from "@/lib/services";
import { apiErrorMessage } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/PageHeader";
import { TableSkeleton } from "@/components/Skeletons";
import { RefreshCw, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { fmtCairo } from "@/lib/format";

export default function ExchangeRates() {
  const [rates, setRates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await ratesApi.list();
      setRates(data.items ?? data ?? []);
    } catch (e) {
      toast.error(apiErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);

  const refresh = async () => {
    setRefreshing(true);
    try {
      await ratesApi.refresh();
      toast.success("Rates refreshed");
      load();
    } catch (e) {
      toast.error(apiErrorMessage(e));
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Exchange Rates"
        description="Currency conversion rates used across the system."
        actions={
          <Button onClick={refresh} disabled={refreshing}>
            {refreshing ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4 mr-2" />
            )}
            Refresh
          </Button>
        }
      />
      <Card className="shadow-card">
        <CardContent className="p-0">
          {loading ? (
            <div className="p-4">
              <TableSkeleton />
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-muted/40">
                <tr className="text-left text-muted-foreground">
                  <th className="py-3 px-4 font-medium">From</th>
                  <th className="py-3 px-4 font-medium">To</th>
                  <th className="py-3 px-4 font-medium">Rate</th>
                  <th className="py-3 px-4 font-medium">Updated</th>
                </tr>
              </thead>
              <tbody>
                {rates.map((r, i) => (
                  <tr key={i} className="border-t">
                    <td className="py-3 px-4 font-medium">{r.fromCurrency ?? r.from}</td>
                    <td className="py-3 px-4">{r.toCurrency ?? r.to}</td>
                    <td className="py-3 px-4">{r.rate}</td>
                    <td className="py-3 px-4 text-muted-foreground">{fmtCairo(r.updatedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
