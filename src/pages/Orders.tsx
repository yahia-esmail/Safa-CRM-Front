import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ordersApi, companiesApi } from "@/lib/services";
import { apiErrorMessage } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/PageHeader";
import { TableSkeleton } from "@/components/Skeletons";
import { Plus, FileText, Download } from "lucide-react";
import { toast } from "sonner";
import { fmtCairo, fmtCurrency } from "@/lib/format";
import { ORDER_STATUSES } from "@/lib/enums";

const statusColors: Record<string, string> = {
  Draft: "bg-muted text-muted-foreground",
  Confirmed: "bg-success/15 text-success",
  Cancelled: "bg-destructive/15 text-destructive",
};

const PAGE_SIZE = 20;

export default function Orders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [companies, setCompanies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<string>("all");
  const [companyId, setCompanyId] = useState<string>("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    companiesApi
      .list({ pageSize: 200 })
      .then((r) => setCompanies(r.data?.items ?? r.data ?? []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const { data } = await ordersApi.list({
          page,
          pageSize: PAGE_SIZE,
          status: status === "all" ? undefined : status,
          companyId: companyId === "all" ? undefined : companyId,
          from: from || undefined,
          to: to || undefined,
        });
        setOrders(data.items ?? data ?? []);
        setTotal(data.totalCount ?? data.total ?? 0);
      } catch (e) {
        toast.error(apiErrorMessage(e));
      } finally {
        setLoading(false);
      }
    })();
  }, [page, status, companyId, from, to]);

  const handleExport = async () => {
    try {
      const response = await ordersApi.export({
        status: status === "all" ? undefined : status,
        companyId: companyId === "all" ? undefined : companyId,
        from: from || undefined,
        to: to || undefined,
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `Orders_Export_${new Date().getTime()}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (e) {
      toast.error("Failed to export orders");
    }
  };

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div>
      <PageHeader
        title="Orders"
        description="Sales orders and invoices."
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleExport}>
              <Download className="h-4 w-4 mr-2" /> Export
            </Button>
            <Button asChild>
              <Link to="/orders/new">
                <Plus className="h-4 w-4 mr-2" /> New Order
              </Link>
            </Button>
          </div>
        }
      />

      <Card className="shadow-card mb-4">
        <CardContent className="p-4 grid grid-cols-1 md:grid-cols-4 gap-3">
          <Select value={status} onValueChange={(v) => { setStatus(v); setPage(1); }}>
            <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {ORDER_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={companyId} onValueChange={(v) => { setCompanyId(v); setPage(1); }}>
            <SelectTrigger><SelectValue placeholder="Company" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All companies</SelectItem>
              {companies.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Input type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }} placeholder="From" />
          <Input type="date" value={to} onChange={(e) => { setTo(e.target.value); setPage(1); }} placeholder="To" />
        </CardContent>
      </Card>

      <Card className="shadow-card">
        <CardContent className="p-0">
          {loading ? (
            <div className="p-4"><TableSkeleton /></div>
          ) : orders.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">No orders found.</div>
          ) : (
            <div className="overflow-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/40">
                  <tr className="text-left text-muted-foreground">
                    <th className="py-3 px-4 font-medium">Order #</th>
                    <th className="py-3 px-4 font-medium">Company</th>
                    <th className="py-3 px-4 font-medium">Type</th>
                    <th className="py-3 px-4 font-medium">Status</th>
                    <th className="py-3 px-4 font-medium">Total</th>
                    <th className="py-3 px-4 font-medium">USD</th>
                    <th className="py-3 px-4 font-medium">Created</th>
                    <th className="py-3 px-4 font-medium"></th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o: any) => (
                    <tr key={o.id} className="border-t hover:bg-muted/30">
                      <td className="py-3 px-4 font-medium">
                        <Link to={`/orders/${o.id}`} className="hover:text-primary">
                          {o.orderNumber ?? o.orderReference ?? o.id?.slice(0, 8)}
                        </Link>
                      </td>
                      <td className="py-3 px-4">{o.companyName ?? "—"}</td>
                      <td className="py-3 px-4">{o.saleOrderType ?? "—"}</td>
                      <td className="py-3 px-4">
                        <Badge variant="secondary" className={statusColors[o.status] ?? ""}>
                          {o.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 font-medium">
                        {fmtCurrency(o.originalAmount ?? o.totalAmount, o.originalCurrency ?? o.currency)}
                      </td>
                      <td className="py-3 px-4 text-muted-foreground">
                        {o.usdAmount != null ? fmtCurrency(o.usdAmount, "USD") : "—"}
                      </td>
                      <td className="py-3 px-4 text-muted-foreground">{fmtCairo(o.createdAt)}</td>
                      <td className="py-3 px-4">
                        <Button size="sm" variant="ghost" asChild>
                          <Link to={`/invoices/${o.id}`}>
                            <FileText className="h-4 w-4" />
                          </Link>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {pages > 1 && (
        <div className="flex items-center justify-between mt-4 text-sm">
          <div className="text-muted-foreground">Page {page} of {pages} · {total} total</div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</Button>
            <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</Button>
          </div>
        </div>
      )}
    </div>
  );
}
