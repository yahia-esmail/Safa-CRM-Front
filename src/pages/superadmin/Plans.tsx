import { useEffect, useState } from "react";
import { superAdminApi } from "@/lib/services";
import { apiErrorMessage } from "@/lib/api";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface Plan {
  id: string;
  name: string;
  priceUsd: number;
  maxUsers: number;
  maxCompanies: number;
}

export default function Plans() {
  const [items, setItems] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", priceUsd: "", maxUsers: "", maxCompanies: "" });

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await superAdminApi.plans.list();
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

  const create = async () => {
    if (!form.name.trim()) return toast.error("Name required");
    setSaving(true);
    try {
      await superAdminApi.plans.create({
        name: form.name,
        priceUsd: parseFloat(form.priceUsd || "0"),
        maxUsers: parseInt(form.maxUsers || "0", 10),
        maxCompanies: parseInt(form.maxCompanies || "0", 10),
      });
      toast.success("Plan created");
      setOpen(false);
      setForm({ name: "", priceUsd: "", maxUsers: "", maxCompanies: "" });
      load();
    } catch (e) {
      toast.error(apiErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Delete plan?")) return;
    try {
      await superAdminApi.plans.remove(id);
      toast.success("Deleted");
      load();
    } catch (e) {
      toast.error(apiErrorMessage(e));
    }
  };

  return (
    <div>
      <PageHeader
        title="Subscription Plans"
        actions={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 me-2" /> New Plan
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>New Plan</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <Row label="Name">
                  <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </Row>
                <Row label="Price (USD/month)">
                  <Input type="number" value={form.priceUsd} onChange={(e) => setForm({ ...form, priceUsd: e.target.value })} />
                </Row>
                <Row label="Max Users">
                  <Input type="number" value={form.maxUsers} onChange={(e) => setForm({ ...form, maxUsers: e.target.value })} />
                </Row>
                <Row label="Max Companies">
                  <Input type="number" value={form.maxCompanies} onChange={(e) => setForm({ ...form, maxCompanies: e.target.value })} />
                </Row>
              </div>
              <DialogFooter>
                <Button onClick={create} disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 me-2 animate-spin" />}
                  Create
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        }
      />
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center h-40">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : items.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">No plans</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Max Users</TableHead>
                  <TableHead>Max Companies</TableHead>
                  <TableHead className="text-end">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>{p.name}</TableCell>
                    <TableCell>${p.priceUsd}</TableCell>
                    <TableCell>{p.maxUsers}</TableCell>
                    <TableCell>{p.maxCompanies}</TableCell>
                    <TableCell className="text-end">
                      <Button variant="ghost" size="icon" onClick={() => remove(p.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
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

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
