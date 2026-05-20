import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ordersApi, companiesApi, solutionsApi, ratesApi, filesApi } from "@/lib/services";
import { apiErrorMessage } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/PageHeader";
import { SALE_ORDER_TYPES, ORDER_STATUSES, PAYMENT_METHODS } from "@/lib/enums";
import { Plus, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { fmtCurrency } from "@/lib/format";

interface Item {
  solutionId: string;
  description: string;
  quantity: number;
  unitPrice: number;
  startDate: string;
  endDate: string;
  note: string;
}

const emptyItem = (): Item => ({
  solutionId: "",
  description: "",
  quantity: 1,
  unitPrice: 0,
  startDate: "",
  endDate: "",
  note: "",
});

export default function OrderForm() {
  const navigate = useNavigate();
  const [companies, setCompanies] = useState<any[]>([]);
  const [solutions, setSolutions] = useState<any[]>([]);
  const [companyId, setCompanyId] = useState("");
  const [orderReference, setOrderReference] = useState("");
  const [saleOrderType, setSaleOrderType] = useState("New");
  const [status, setStatus] = useState("Draft");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [originalCurrency, setOriginalCurrency] = useState("USD");
  const [items, setItems] = useState<Item[]>([emptyItem()]);
  const [attachmentUrl, setAttachmentUrl] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [rates, setRates] = useState<Record<string, number>>({});

  useEffect(() => {
    (async () => {
      try {
        const [c, s, r] = await Promise.all([
          companiesApi.list({ pageSize: 200 }).catch(() => ({ data: { items: [] } })),
          solutionsApi.list({ isActive: true }).catch(() => ({ data: { items: [] } })),
          ratesApi.today().catch(() => ({ data: {} })),
        ]);
        setCompanies(c.data?.items ?? c.data ?? []);
        setSolutions(s.data?.items ?? s.data ?? []);
        const list: any[] = r.data?.items ?? r.data?.rates ?? r.data ?? [];
        const map: Record<string, number> = {};
        if (Array.isArray(list)) {
          list.forEach((x: any) => {
            const from = x.fromCurrency ?? x.from ?? x.currency;
            if (from && x.rate) map[from] = Number(x.rate);
          });
        }
        setRates(map);
      } catch (e) {
        toast.error(apiErrorMessage(e));
      }
    })();
  }, []);

  const originalAmount = useMemo(
    () => items.reduce((s, it) => s + it.quantity * it.unitPrice, 0),
    [items]
  );
  const usdRate = rates[originalCurrency] ?? (originalCurrency === "USD" ? 1 : undefined);
  const usdPreview = usdRate ? originalAmount / usdRate : null;

  const updateItem = (i: number, patch: Partial<Item>) => {
    setItems(items.map((it, idx) => (idx === i ? { ...it, ...patch } : it)));
  };

  const onUpload = async (file: File) => {
    setUploading(true);
    try {
      const { data } = await filesApi.upload(file);
      setAttachmentUrl(data.url);
      toast.success("Attachment uploaded");
    } catch (e) {
      toast.error(apiErrorMessage(e));
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyId) return toast.error("Select a company");
    if (items.length < 1) return toast.error("At least one item required");
    for (const it of items) {
      if (it.startDate && it.endDate && it.endDate < it.startDate)
        return toast.error("Item end date must be on/after start date");
    }
    setSaving(true);
    try {
      const { data } = await ordersApi.create({
        companyId,
        orderReference: orderReference || undefined,
        saleOrderType,
        status,
        paymentMethod,
        originalCurrency,
        attachmentUrl: attachmentUrl || undefined,
        items: items.map((it) => ({
          solutionId: it.solutionId || undefined,
          description: it.description,
          quantity: it.quantity,
          unitPrice: it.unitPrice,
          startDate: it.startDate || undefined,
          endDate: it.endDate || undefined,
          note: it.note || undefined,
        })),
      });
      toast.success("Order created");
      navigate(`/orders/${data.id ?? ""}`);
    } catch (e) {
      toast.error(apiErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-6xl">
      <PageHeader title="New Order" />
      <form onSubmit={submit} className="space-y-4">
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="text-base">Order details</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2 md:col-span-2">
              <Label>Company *</Label>
              <Select value={companyId} onValueChange={setCompanyId}>
                <SelectTrigger><SelectValue placeholder="Select company…" /></SelectTrigger>
                <SelectContent>
                  {companies.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Order reference</Label>
              <Input value={orderReference} onChange={(e) => setOrderReference(e.target.value)} placeholder="Optional" />
            </div>
            <SelectField label="Type" value={saleOrderType} onChange={setSaleOrderType} options={SALE_ORDER_TYPES} />
            <SelectField label="Status" value={status} onChange={setStatus} options={ORDER_STATUSES} />
            <SelectField label="Payment" value={paymentMethod} onChange={setPaymentMethod} options={PAYMENT_METHODS} />
            <div className="space-y-2">
              <Label>Currency</Label>
              <Input value={originalCurrency} onChange={(e) => setOriginalCurrency(e.target.value.toUpperCase())} maxLength={3} />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>Attachment</Label>
              <div className="flex items-center gap-2">
                <Input
                  type="file"
                  disabled={uploading}
                  onChange={(e) => e.target.files?.[0] && onUpload(e.target.files[0])}
                />
                {uploading && <Loader2 className="h-4 w-4 animate-spin" />}
                {attachmentUrl && (
                  <a className="text-xs text-primary underline" href={attachmentUrl} target="_blank" rel="noreferrer">View</a>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Items</CardTitle>
            <Button type="button" size="sm" variant="outline" onClick={() => setItems([...items, emptyItem()])}>
              <Plus className="h-4 w-4 mr-1" /> Add item
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {items.map((it, i) => {
              const isDiscount = it.unitPrice < 0;
              return (
                <div key={i} className="rounded-lg border p-3 space-y-2">
                  <div className="grid grid-cols-1 md:grid-cols-[2fr_2fr_80px_120px_40px] gap-2 items-end">
                    <div className="space-y-1">
                      <Label className="text-xs">Solution</Label>
                      <Select value={it.solutionId} onValueChange={(v) => updateItem(i, { solutionId: v })}>
                        <SelectTrigger><SelectValue placeholder="—" /></SelectTrigger>
                        <SelectContent>
                          {solutions.map((s) => (
                            <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Description</Label>
                      <Input value={it.description} onChange={(e) => updateItem(i, { description: e.target.value })} />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Qty</Label>
                      <Input type="number" min={1} value={it.quantity}
                        onChange={(e) => updateItem(i, { quantity: parseInt(e.target.value) || 1 })} />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Unit price (negative = discount)</Label>
                      <Input type="number" step="0.01" value={it.unitPrice}
                        onChange={(e) => updateItem(i, { unitPrice: parseFloat(e.target.value) || 0 })}
                        className={isDiscount ? "text-destructive" : ""} />
                    </div>
                    <Button type="button" size="icon" variant="ghost"
                      onClick={() => setItems(items.filter((_, idx) => idx !== i))}
                      disabled={items.length === 1}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    <div className="space-y-1">
                      <Label className="text-xs">Start date</Label>
                      <Input type="date" value={it.startDate} onChange={(e) => updateItem(i, { startDate: e.target.value })} />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">End date</Label>
                      <Input type="date" value={it.endDate} onChange={(e) => updateItem(i, { endDate: e.target.value })} />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Line total</Label>
                      <div className={`h-10 flex items-center px-3 rounded-md border bg-muted/30 text-sm font-medium ${isDiscount ? "text-destructive" : ""}`}>
                        {fmtCurrency(it.quantity * it.unitPrice, originalCurrency)}
                        {isDiscount && <span className="ml-2 text-[10px]">(Discount)</span>}
                      </div>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Note</Label>
                    <Textarea rows={2} value={it.note} onChange={(e) => updateItem(i, { note: e.target.value })} />
                  </div>
                </div>
              );
            })}

            <div className="flex justify-end pt-3 border-t">
              <div className="text-right">
                <div className="text-lg font-semibold">
                  Total: {fmtCurrency(originalAmount, originalCurrency)}
                </div>
                {usdPreview != null && originalCurrency !== "USD" && (
                  <div className="text-sm text-muted-foreground">
                    ≈ {fmtCurrency(usdPreview, "USD")} @ {usdRate}
                  </div>
                )}
                {usdPreview == null && originalCurrency !== "USD" && (
                  <div className="text-xs text-warning">No rate found for {originalCurrency}</div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => navigate("/orders")}>Cancel</Button>
          <Button type="submit" disabled={saving}>
            {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Create order
          </Button>
        </div>
      </form>
    </div>
  );
}

function SelectField({
  label, value, onChange, options,
}: { label: string; value: string; onChange: (v: string) => void; options: readonly string[]; }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger><SelectValue /></SelectTrigger>
        <SelectContent>
          {options.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );
}
