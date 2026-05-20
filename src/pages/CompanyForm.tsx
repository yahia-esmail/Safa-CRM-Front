import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { companiesApi, filesApi } from "@/lib/services";
import { apiErrorMessage } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/PageHeader";
import {
  COMPANY_STAGES,
  LEAD_SOURCES,
  ACCOUNT_TYPES,
  LEAD_STATUSES,
} from "@/lib/enums";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface Form {
  arabicName: string;
  englishName: string;
  country: string;
  email: string;
  phone: string;
  stage: string;
  leadSource: string;
  accountType: string;
  leadStatus: string;
  safaKey: string;
  expectedRevenue: string;
  contractAttachmentUrl: string;
  applicationFormUrl: string;
  notes: string;
}

const empty: Form = {
  arabicName: "",
  englishName: "",
  country: "",
  email: "",
  phone: "",
  stage: "LeadOpportunity",
  leadSource: "Website",
  accountType: "New",
  leadStatus: "Reached",
  safaKey: "",
  expectedRevenue: "",
  contractAttachmentUrl: "",
  applicationFormUrl: "",
  notes: "",
};

export default function CompanyForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState<Form>(empty);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    (async () => {
      setLoading(true);
      try {
        const { data } = await companiesApi.get(id!);
        setForm({
          arabicName: data.arabicName ?? data.name ?? "",
          englishName: data.englishName ?? "",
          country: data.country ?? "",
          email: data.email ?? "",
          phone: data.phone ?? "",
          stage: data.stage ?? "LeadOpportunity",
          leadSource: data.leadSource ?? "Website",
          accountType: data.accountType ?? "New",
          leadStatus: data.leadStatus ?? "Reached",
          safaKey: data.safaKey?.toString() ?? "",
          expectedRevenue: data.expectedRevenue?.toString() ?? "",
          contractAttachmentUrl: data.contractAttachmentUrl ?? "",
          applicationFormUrl: data.applicationFormUrl ?? "",
          notes: data.notes ?? "",
        });
      } catch (e) {
        toast.error(apiErrorMessage(e));
      } finally {
        setLoading(false);
      }
    })();
  }, [id, isEdit]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.arabicName.trim()) return toast.error("Arabic name required");
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) return toast.error("Invalid email");
    if (form.phone && !/^\+\d{6,15}$/.test(form.phone))
      return toast.error("Phone must be E.164 like +966501234567");
    if (form.safaKey && !/^\d+$/.test(form.safaKey))
      return toast.error("SafaKey must be a positive integer");

    const payload = {
      ...form,
      safaKey: form.safaKey ? parseInt(form.safaKey, 10) : undefined,
      expectedRevenue: form.expectedRevenue ? parseFloat(form.expectedRevenue) : undefined,
    };
    setSaving(true);
    try {
      if (isEdit) {
        await companiesApi.update(id!, payload);
        toast.success("Company updated");
      } else {
        await companiesApi.create(payload);
        toast.success("Company created");
      }
      navigate("/companies");
    } catch (e) {
      toast.error(apiErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <PageHeader title={isEdit ? "Edit Company" : "New Company"} />
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="text-base">Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Arabic Name *">
              <Input dir="rtl" value={form.arabicName} onChange={(e) => setForm({ ...form, arabicName: e.target.value })} required />
            </Field>
            <Field label="English Name">
              <Input value={form.englishName} onChange={(e) => setForm({ ...form, englishName: e.target.value })} />
            </Field>
            <Field label="Country">
              <Input value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
            </Field>
            <Field label="Email">
              <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </Field>
            <Field label="Phone (E.164)">
              <Input
                placeholder="+966501234567"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </Field>
            <SelectField label="Stage" value={form.stage} onChange={(v) => setForm({ ...form, stage: v })} options={COMPANY_STAGES} />
            <SelectField label="Lead Source" value={form.leadSource} onChange={(v) => setForm({ ...form, leadSource: v })} options={LEAD_SOURCES} />
            <SelectField label="Account Type" value={form.accountType} onChange={(v) => setForm({ ...form, accountType: v })} options={ACCOUNT_TYPES} />
            <SelectField label="Lead Status" value={form.leadStatus} onChange={(v) => setForm({ ...form, leadStatus: v })} options={LEAD_STATUSES} />
            <Field label="SafaKey">
              <Input
                type="number"
                min={1}
                value={form.safaKey}
                onChange={(e) => setForm({ ...form, safaKey: e.target.value })}
              />
            </Field>
            <Field label="Expected Revenue (USD)">
              <Input
                type="number"
                min={0}
                step="0.01"
                value={form.expectedRevenue}
                onChange={(e) => setForm({ ...form, expectedRevenue: e.target.value })}
              />
            </Field>
            <FileField
              label="Contract Attachment"
              currentUrl={form.contractAttachmentUrl}
              onUploaded={(url) => setForm({ ...form, contractAttachmentUrl: url })}
            />
            <FileField
              label="Application Form"
              currentUrl={form.applicationFormUrl}
              onUploaded={(url) => setForm({ ...form, applicationFormUrl: url })}
            />
            <Field label="Notes" full>
              <textarea
                className="flex min-h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </Field>
            <div className="md:col-span-2 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => navigate(-1)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {isEdit ? "Save changes" : "Create company"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function Field({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) {
  return (
    <div className={`space-y-2 ${full ? "md:col-span-2" : ""}`}>
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: readonly string[];
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o} value={o}>
              {o}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function FileField({
  label,
  currentUrl,
  onUploaded,
}: {
  label: string;
  currentUrl: string;
  onUploaded: (url: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { data } = await filesApi.upload(file);
      onUploaded(data.url);
      toast.success(`${label} uploaded`);
    } catch (err) {
      toast.error("Upload failed");
    } finally {
      setUploading(false);
    }
  };
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Input type="file" disabled={uploading} onChange={handleChange} />
      {currentUrl && (
        <a href={currentUrl} target="_blank" rel="noreferrer" className="text-xs text-primary truncate block">
          {currentUrl}
        </a>
      )}
    </div>
  );
}
