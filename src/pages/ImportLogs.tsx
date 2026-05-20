import { useEffect, useState } from "react";
import { importApi } from "@/lib/services";
import { apiErrorMessage } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/PageHeader";
import { TableSkeleton } from "@/components/Skeletons";
import { toast } from "sonner";
import { fmtCairo } from "@/lib/format";

export default function ImportLogs() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await importApi.logs();
        setLogs(data.items ?? data ?? []);
      } catch (e) {
        toast.error(apiErrorMessage(e));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div>
      <PageHeader title="Import Logs" description="History of bulk imports." />
      <Card className="shadow-card">
        <CardContent className="p-0">
          {loading ? (
            <div className="p-4">
              <TableSkeleton />
            </div>
          ) : logs.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">No imports yet.</div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-muted/40">
                <tr className="text-left text-muted-foreground">
                  <th className="py-3 px-4 font-medium">When</th>
                  <th className="py-3 px-4 font-medium">By</th>
                  <th className="py-3 px-4 font-medium">Total</th>
                  <th className="py-3 px-4 font-medium">Imported</th>
                  <th className="py-3 px-4 font-medium">Errors</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((l, i) => (
                  <tr key={l.id ?? i} className="border-t">
                    <td className="py-3 px-4">{fmtCairo(l.createdAt)}</td>
                    <td className="py-3 px-4">{l.userName ?? "—"}</td>
                    <td className="py-3 px-4">{l.totalRows ?? "—"}</td>
                    <td className="py-3 px-4">{l.importedCount ?? "—"}</td>
                    <td className="py-3 px-4 text-destructive">{l.errorCount ?? 0}</td>
                    <td className="py-3 px-4">
                      <Badge variant="secondary">{l.status ?? "Done"}</Badge>
                    </td>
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
