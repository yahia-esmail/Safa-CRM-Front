import { useParams } from "react-router-dom";
import { API_BASE } from "@/lib/api";
import { useAuthStore } from "@/stores/auth";
import { useEffect, useState } from "react";
import { Loader2, Download } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function InvoicePdf() {
  const { orderId } = useParams();
  const token = useAuthStore((s) => s.accessToken);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let revoke: string | null = null;
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/invoices/${orderId}/pdf`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const blob = await res.blob();
        revoke = URL.createObjectURL(blob);
        setBlobUrl(revoke);
      } catch (e: any) {
        toast.error(e?.message ?? "Failed to load PDF");
      } finally {
        setLoading(false);
      }
    })();
    return () => {
      if (revoke) URL.revokeObjectURL(revoke);
    };
  }, [orderId, token]);

  const download = () => {
    if (!blobUrl) return;
    const a = document.createElement("a");
    a.href = blobUrl;
    a.download = `invoice-${orderId}.pdf`;
    a.click();
  };

  return (
    <div className="h-full flex flex-col">
      <PageHeader
        title="Invoice"
        description={`Order ${orderId}`}
        actions={
          <Button onClick={download} disabled={!blobUrl}>
            <Download className="h-4 w-4 mr-2" /> Download
          </Button>
        }
      />
      <div className="flex-1 min-h-[70vh] bg-muted rounded-lg overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : blobUrl ? (
          <iframe src={blobUrl} className="w-full h-full min-h-[70vh]" title="Invoice PDF" />
        ) : (
          <div className="p-8 text-center text-muted-foreground">Failed to load PDF.</div>
        )}
      </div>
    </div>
  );
}

