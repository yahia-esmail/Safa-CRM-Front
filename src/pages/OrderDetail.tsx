import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ordersApi, invoicesApi } from "@/lib/services";
import { apiErrorMessage } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/PageHeader";
import { Loader2, FileText, Mail } from "lucide-react";
import { toast } from "sonner";
import { fmtCairo, fmtCurrency } from "@/lib/format";

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await ordersApi.get(id!);
        setOrder(data);
      } catch (e) {
        toast.error(apiErrorMessage(e));
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const sendEmail = async () => {
    try {
      await invoicesApi.sendEmail(id!);
      toast.success("Invoice email sent");
    } catch (e) {
      toast.error(apiErrorMessage(e));
    }
  };

  if (loading)
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  if (!order) return <div>Not found</div>;

  return (
    <div>
      <PageHeader
        title={`Order ${order.orderNumber ?? order.id?.slice(0, 8)}`}
        description={order.companyName}
        actions={
          <>
            <Button variant="outline" asChild>
              <Link to={`/invoices/${id}`}>
                <FileText className="h-4 w-4 mr-2" /> Invoice PDF
              </Link>
            </Button>
            <Button onClick={sendEmail}>
              <Mail className="h-4 w-4 mr-2" /> Email invoice
            </Button>
          </>
        }
      />
      <Card className="shadow-card mb-4">
        <CardHeader>
          <CardTitle className="text-base">Summary</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <Info label="Status">
            <Badge variant="secondary">{order.status}</Badge>
          </Info>
          <Info label="Type">{order.saleOrderType}</Info>
          <Info label="Payment">{order.paymentMethod}</Info>
          <Info label="Currency">{order.currency}</Info>
          <Info label="Original">{fmtCurrency(order.originalAmount, order.currency)}</Info>
          <Info label="Total">{fmtCurrency(order.totalAmount, order.currency)}</Info>
          <Info label="Start">{order.startDate ?? "—"}</Info>
          <Info label="End">{order.endDate ?? "—"}</Info>
          <Info label="Created">{fmtCairo(order.createdAt)}</Info>
        </CardContent>
      </Card>

      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="text-base">Items</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead className="bg-muted/40">
              <tr className="text-left text-muted-foreground">
                <th className="py-3 px-4 font-medium">Description</th>
                <th className="py-3 px-4 font-medium">Qty</th>
                <th className="py-3 px-4 font-medium">Unit</th>
                <th className="py-3 px-4 font-medium text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {(order.items ?? []).map((it: any, i: number) => {
                const isDiscount = it.unitPrice < 0;
                return (
                  <tr key={i} className="border-t">
                    <td className="py-3 px-4">
                      {it.description ?? it.solutionName}
                      {isDiscount && (
                        <span className="ml-2 text-xs text-destructive">(Discount)</span>
                      )}
                    </td>
                    <td className="py-3 px-4">{it.quantity}</td>
                    <td className={`py-3 px-4 ${isDiscount ? "text-destructive" : ""}`}>
                      {fmtCurrency(it.unitPrice, order.currency)}
                    </td>
                    <td
                      className={`py-3 px-4 text-right font-medium ${
                        isDiscount ? "text-destructive" : ""
                      }`}
                    >
                      {fmtCurrency(it.quantity * it.unitPrice, order.currency)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}

function Info({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 font-medium">{children}</div>
    </div>
  );
}
