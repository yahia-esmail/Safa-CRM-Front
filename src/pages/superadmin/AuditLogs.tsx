import { useEffect, useState } from "react";
import { superAdminApi } from "@/lib/services";
import { apiErrorMessage } from "@/lib/api";
import { PageHeader } from "@/components/PageHeader";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

interface Log {
  id: string;
  entity: string;
  action: string;
  userName?: string;
  createdAt: string;
  details?: string;
}

export default function AuditLogs() {
  const [items, setItems] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);
  const [entity, setEntity] = useState("");
  const [user, setUser] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await superAdminApi.audit({
        entity: entity || undefined,
        user: user || undefined,
      });
      setItems(data?.items ?? data ?? []);
    } catch (e) {
      toast.error(apiErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div>
      <PageHeader title="Audit Logs" />
      <div className="flex gap-2 mb-4">
        <Input placeholder="Entity" value={entity} onChange={(e) => setEntity(e.target.value)} className="max-w-48" />
        <Input placeholder="User" value={user} onChange={(e) => setUser(e.target.value)} className="max-w-48" />
        <Button onClick={load}>Filter</Button>
      </div>
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center h-40">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : items.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">No logs</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>When</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Entity</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((l) => (
                  <TableRow key={l.id}>
                    <TableCell className="text-xs">{new Date(l.createdAt).toLocaleString()}</TableCell>
                    <TableCell>{l.userName || "-"}</TableCell>
                    <TableCell>{l.entity}</TableCell>
                    <TableCell>{l.action}</TableCell>
                    <TableCell className="text-xs text-muted-foreground max-w-md truncate">{l.details}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
