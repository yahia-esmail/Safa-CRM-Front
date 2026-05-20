import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { importApi } from "@/lib/services";
import { apiErrorMessage } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/PageHeader";
import { Download, Upload, CheckCircle2, AlertTriangle, XCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function BulkImport() {
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<any>(null);
  const [importId, setImportId] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const [busy, setBusy] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const remaining = expiresAt ? Math.max(0, Math.floor((expiresAt - now) / 1000)) : 0;
  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;

  const downloadTemplate = async () => {
    try {
      const res = await importApi.template();
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = "companies-template.xlsx";
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      toast.error(apiErrorMessage(e));
    }
  };

  const upload = async () => {
    if (!file) return;
    if (!file.name.endsWith(".xlsx")) return toast.error("Only .xlsx files allowed");
    if (file.size > 10 * 1024 * 1024) return toast.error("Max 10MB");
    setBusy(true);
    try {
      const { data } = await importApi.preview(file);
      setPreview(data);
      setImportId(data.importId);
      setExpiresAt(Date.now() + 15 * 60 * 1000);
      setStep(2);
    } catch (e) {
      toast.error(apiErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const confirm = async () => {
    if (!importId) return;
    setBusy(true);
    try {
      await importApi.confirm(importId);
      toast.success("Import completed");
      setStep(3);
    } catch (e) {
      toast.error(apiErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <PageHeader
        title="Bulk Import Companies"
        description="Step-by-step wizard for importing from Excel."
      />

      <div className="flex items-center gap-2 mb-6">
        {[1, 2, 3].map((n) => (
          <div key={n} className="flex-1 flex items-center gap-2">
            <div
              className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                step >= n
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {n}
            </div>
            {n < 3 && <div className={`flex-1 h-1 rounded ${step > n ? "bg-primary" : "bg-muted"}`} />}
          </div>
        ))}
      </div>

      {step === 1 && (
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="text-base">1. Download template & upload</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button variant="outline" onClick={downloadTemplate}>
              <Download className="h-4 w-4 mr-2" /> Download template
            </Button>
            <div className="border-2 border-dashed rounded-lg p-8 text-center">
              <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
              <input
                ref={fileInput}
                type="file"
                accept=".xlsx"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
              <Button variant="outline" onClick={() => fileInput.current?.click()}>
                Choose .xlsx file
              </Button>
              {file && <div className="mt-2 text-sm text-muted-foreground">{file.name}</div>}
            </div>
            <Button onClick={upload} disabled={!file || busy} className="w-full">
              {busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Upload & preview
            </Button>
          </CardContent>
        </Card>
      )}

      {step === 2 && preview && (
        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">2. Review preview</CardTitle>
            <div
              className={`text-sm font-mono ${
                remaining < 120 ? "text-destructive" : "text-muted-foreground"
              }`}
            >
              Expires in {mins}:{secs.toString().padStart(2, "0")}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <Stat label="Valid" count={preview.validCount ?? preview.valid?.length ?? 0} icon={CheckCircle2} color="text-success" />
              <Stat label="Duplicates" count={preview.duplicateCount ?? preview.duplicates?.length ?? 0} icon={AlertTriangle} color="text-warning" />
              <Stat label="Errors" count={preview.errorCount ?? preview.errors?.length ?? 0} icon={XCircle} color="text-destructive" />
            </div>

            {(preview.errors?.length ?? 0) > 0 && (
              <div className="border rounded-lg overflow-hidden">
                <div className="bg-destructive/10 text-destructive text-xs font-semibold px-3 py-2">
                  Row errors ({preview.errors.length})
                </div>
                <div className="max-h-60 overflow-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-muted/40">
                      <tr className="text-left text-muted-foreground">
                        <th className="py-2 px-3 font-medium">Row</th>
                        <th className="py-2 px-3 font-medium">Field</th>
                        <th className="py-2 px-3 font-medium">Message</th>
                      </tr>
                    </thead>
                    <tbody>
                      {preview.errors.map((er: any, i: number) => (
                        <tr key={i} className="border-t">
                          <td className="py-1.5 px-3">{er.row ?? er.rowNumber ?? "—"}</td>
                          <td className="py-1.5 px-3">{er.field ?? "—"}</td>
                          <td className="py-1.5 px-3 text-destructive">{er.message ?? er.error ?? "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(1)}>Back</Button>
              <Button onClick={confirm} disabled={busy || remaining <= 0} className="flex-1">
                {busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Confirm import
              </Button>
            </div>
          </CardContent>

        </Card>
      )}

      {step === 3 && (
        <Card className="shadow-card">
          <CardContent className="p-8 text-center space-y-4">
            <CheckCircle2 className="h-12 w-12 mx-auto text-success" />
            <h3 className="text-lg font-semibold">Import complete</h3>
            <Button onClick={() => navigate("/companies")}>Go to companies</Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function Stat({
  label,
  count,
  icon: Icon,
  color,
}: {
  label: string;
  count: number;
  icon: React.ElementType;
  color: string;
}) {
  return (
    <div className="border rounded-lg p-4 text-center">
      <Icon className={`h-6 w-6 mx-auto mb-1 ${color}`} />
      <div className="text-2xl font-bold">{count}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}
