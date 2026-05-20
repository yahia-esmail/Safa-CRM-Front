import { useState } from "react";
import { aiApi, emailApi } from "@/lib/services";
import { apiErrorMessage } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader } from "@/components/PageHeader";
import { Sparkles, Loader2, Copy, Send } from "lucide-react";
import { toast } from "sonner";

export default function AiEmail() {
  const [purpose, setPurpose] = useState("");
  const [language, setLanguage] = useState("English");
  const [tone, setTone] = useState("Professional");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ subject?: string; body?: string } | null>(null);

  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);

  const compose = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const { data } = await aiApi.composeEmail({ purpose, language, tone });
      setResult(data);
      setSubject(data.subject ?? "");
      setBody(data.body ?? "");
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const send = async () => {
    if (!to || !subject || !body) return toast.error("Recipient, subject and body required");
    setSending(true);
    try {
      await emailApi.send({ to, subject, body });
      toast.success("Email sent");
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <PageHeader title="AI Email Composer" description="Draft and send professional emails in seconds." />
      <Card className="shadow-card mb-4">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" /> Compose
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={compose} className="space-y-4">
            <div className="space-y-2">
              <Label>Purpose</Label>
              <Textarea value={purpose} onChange={(e) => setPurpose(e.target.value)}
                placeholder="e.g. Follow up on the demo we did last week" required rows={3} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Language</Label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="English">English</SelectItem>
                    <SelectItem value="Arabic">Arabic</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Tone</Label>
                <Select value={tone} onValueChange={setTone}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Professional">Professional</SelectItem>
                    <SelectItem value="Friendly">Friendly</SelectItem>
                    <SelectItem value="Persuasive">Persuasive</SelectItem>
                    <SelectItem value="Concise">Concise</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Generate draft
            </Button>
          </form>
        </CardContent>
      </Card>

      {result && (
        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Preview & Send</CardTitle>
            <Button size="sm" variant="ghost"
              onClick={() => {
                navigator.clipboard.writeText(`${subject}\n\n${body}`);
                toast.success("Copied");
              }}>
              <Copy className="h-4 w-4 mr-1" /> Copy
            </Button>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="space-y-2">
              <Label className="text-xs">To</Label>
              <Input type="email" value={to} onChange={(e) => setTo(e.target.value)} placeholder="recipient@example.com" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Subject</Label>
              <Input value={subject} onChange={(e) => setSubject(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Body</Label>
              <Textarea rows={10} value={body} onChange={(e) => setBody(e.target.value)} />
            </div>
            <div className="flex justify-end">
              <Button onClick={send} disabled={sending}>
                {sending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Send className="h-4 w-4 mr-2" />}
                Send email
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
