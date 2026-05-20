import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { companiesApi, aiApi, usersApi } from "@/lib/services";
import { useAuthStore } from "@/stores/auth";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { UserPlus } from "lucide-react";
import { apiErrorMessage } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader } from "@/components/PageHeader";
import { STAGE_COLORS, CompanyStage, ACTIVITY_TYPES } from "@/lib/enums";
import { Edit, Trash2, Plus, Sparkles, TrendingUp, Loader2, Check, X, Tag } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { fmtCairo } from "@/lib/format";

export default function CompanyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [company, setCompany] = useState<any>(null);
  const [contacts, setContacts] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [notes, setNotes] = useState<any[]>([]);
  const [tags, setTags] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [leadScore, setLeadScore] = useState<any>(null);
  const [nextAction, setNextAction] = useState<any>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const isAdmin = useAuthStore((s) => s.user?.role === "Admin" || s.user?.role === "SuperAdmin");
  const [salesUsers, setSalesUsers] = useState<any[]>([]);
  const [assignOpen, setAssignOpen] = useState(false);
  const [assignUserId, setAssignUserId] = useState("");
  const [assigning, setAssigning] = useState(false);

  const openAssign = async () => {
    setAssignOpen(true);
    if (salesUsers.length === 0) {
      try {
        const { data } = await usersApi.list();
        const list = data?.items ?? data ?? [];
        setSalesUsers(list.filter((u: any) => u.role === "Sales"));
      } catch (e) {
        toast.error(apiErrorMessage(e));
      }
    }
  };

  const doAssign = async () => {
    if (!assignUserId) return;
    setAssigning(true);
    try {
      await companiesApi.assign(id!, assignUserId);
      toast.success("Company assigned");
      setAssignOpen(false);
      load();
    } catch (e) {
      toast.error(apiErrorMessage(e));
    } finally {
      setAssigning(false);
    }
  };

  const [newContact, setNewContact] = useState({ name: "", phone: "", email: "", position: "" });
  const [newActivity, setNewActivity] = useState({ type: "ColdCall", note: "", dueDate: "" });
  const [newNote, setNewNote] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const [c, ct, ac, nt, tg] = await Promise.all([
        companiesApi.get(id!),
        companiesApi.contacts.list(id!).catch(() => ({ data: [] })),
        companiesApi.activities.list(id!).catch(() => ({ data: [] })),
        companiesApi.notes.list(id!).catch(() => ({ data: [] })),
        api.get("/tags").catch(() => ({ data: [] })),
      ]);
      setCompany(c.data);
      setContacts(ct.data?.items ?? ct.data ?? []);
      setActivities(ac.data?.items ?? ac.data ?? []);
      setNotes(nt.data?.items ?? nt.data ?? []);
      setTags(tg.data?.items ?? tg.data ?? []);
    } catch (e) {
      toast.error(apiErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const runAi = async () => {
    setAiLoading(true);
    try {
      const [s, n] = await Promise.all([
        aiApi.leadScore(id!),
        aiApi.nextAction(id!),
      ]);
      setLeadScore(s.data);
      setNextAction(n.data);
    } catch (e) {
      toast.error(apiErrorMessage(e));
    } finally {
      setAiLoading(false);
    }
  };

  const remove = async () => {
    try {
      await companiesApi.remove(id!);
      toast.success("Company deleted");
      navigate("/companies");
    } catch (e) {
      toast.error(apiErrorMessage(e));
    }
  };

  const addContact = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await companiesApi.contacts.create(id!, newContact);
      setNewContact({ name: "", phone: "", email: "", position: "" });
      toast.success("Contact added");
      load();
    } catch (e) {
      toast.error(apiErrorMessage(e));
    }
  };

  const addActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await companiesApi.activities.create(id!, {
        ...newActivity,
        dueDate: newActivity.dueDate || undefined,
      });
      setNewActivity({ type: "ColdCall", note: "", dueDate: "" });
      toast.success("Activity logged");
      load();
    } catch (e) {
      toast.error(apiErrorMessage(e));
    }
  };

  const toggleActivity = async (actId: string) => {
    try {
      await companiesApi.activities.toggleComplete(id!, actId);
      toast.success("Activity updated");
      load();
    } catch (e) {
      toast.error(apiErrorMessage(e));
    }
  };

  const removeActivity = async (actId: string) => {
    try {
      await companiesApi.activities.remove(id!, actId);
      toast.success("Activity removed");
      load();
    } catch (e) {
      toast.error(apiErrorMessage(e));
    }
  };

  const addNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote) return;
    try {
      await companiesApi.notes.create(id!, { content: newNote });
      setNewNote("");
      toast.success("Note added");
      load();
    } catch (e) {
      toast.error(apiErrorMessage(e));
    }
  };

  const removeNote = async (noteId: string) => {
    try {
      await companiesApi.notes.remove(id!, noteId);
      toast.success("Note deleted");
      load();
    } catch (e) {
      toast.error(apiErrorMessage(e));
    }
  };

  const assignTag = async (tagId: string) => {
    try {
      await companiesApi.tags.assign(id!, tagId);
      load();
    } catch (e) {
      toast.error(apiErrorMessage(e));
    }
  };

  const removeTag = async (tagId: string) => {
    try {
      await companiesApi.tags.remove(id!, tagId);
      load();
    } catch (e) {
      toast.error(apiErrorMessage(e));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }
  if (!company) return <div>Not found</div>;

  return (
    <div>
      <PageHeader
        title={
          <div className="flex items-center gap-3">
            {company.name}
            {company.tags?.map((t: any) => (
              <Badge key={t.id} style={{ backgroundColor: t.color }} className="text-white hover:opacity-80 gap-1 pr-1">
                {t.name}
                <X className="h-3 w-3 cursor-pointer" onClick={(e) => { e.preventDefault(); removeTag(t.id); }} />
              </Badge>
            ))}
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="h-6 w-6 rounded-full"><Tag className="h-3 w-3" /></Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[400px]">
                <DialogHeader><DialogTitle>Assign Tag</DialogTitle></DialogHeader>
                <div className="flex flex-wrap gap-2 py-4">
                  {tags.map((t) => (
                    <Badge
                      key={t.id}
                      style={{ backgroundColor: t.color }}
                      className="cursor-pointer text-white hover:opacity-80"
                      onClick={() => assignTag(t.id)}
                    >
                      {t.name}
                    </Badge>
                  ))}
                  {tags.length === 0 && <p className="text-sm text-muted-foreground">No tags available.</p>}
                </div>
              </DialogContent>
            </Dialog>
          </div>
        }
        description={company.country}
        actions={
          <>
            {isAdmin && (
              <Dialog open={assignOpen} onOpenChange={setAssignOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" onClick={openAssign}>
                    <UserPlus className="h-4 w-4 mr-2" /> Assign
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Assign to Sales</DialogTitle>
                  </DialogHeader>
                  <Select value={assignUserId} onValueChange={setAssignUserId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select sales user" />
                    </SelectTrigger>
                    <SelectContent>
                      {salesUsers.map((u) => (
                        <SelectItem key={u.id} value={u.id}>
                          {u.name ?? u.email}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setAssignOpen(false)}>Cancel</Button>
                    <Button onClick={doAssign} disabled={!assignUserId || assigning}>
                      {assigning && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Assign
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            )}
            <Button variant="outline" asChild>
              <Link to={`/companies/${id}/edit`}>
                <Edit className="h-4 w-4 mr-2" /> Edit
              </Link>
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive">
                  <Trash2 className="h-4 w-4 mr-2" /> Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete this company?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will soft-delete the record. You can restore it later.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={remove}>Delete</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <Card className="shadow-card lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Overview</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4 text-sm">
            <Info label="Stage">
              {company.stage && (
                <Badge variant="secondary" className={STAGE_COLORS[company.stage as CompanyStage]}>
                  {company.stage}
                </Badge>
              )}
            </Info>
            <Info label="Lead source">{company.leadSource ?? "—"}</Info>
            <Info label="Account type">{company.accountType ?? "—"}</Info>
            <Info label="Lead status">{company.leadStatus ?? "—"}</Info>
            <Info label="Email">{company.email ?? "—"}</Info>
            <Info label="Phone">{company.phone ?? "—"}</Info>
            <Info label="SafaKey">{company.safaKey ?? "—"}</Info>
            <Info label="Created">{fmtCairo(company.createdAt)}</Info>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" /> AI Insights
            </CardTitle>
            <Button size="sm" variant="outline" onClick={runAi} disabled={aiLoading}>
              {aiLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : "Analyze"}
            </Button>
          </CardHeader>
          <CardContent className="text-sm space-y-3">
            {leadScore ? (
              <div>
                <div className="text-xs text-muted-foreground">Lead score</div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold">{leadScore.score ?? "—"}</span>
                  <Badge>{leadScore.grade ?? "—"}</Badge>
                </div>
              </div>
            ) : (
              <p className="text-muted-foreground">Click Analyze to run AI scoring (2–5s).</p>
            )}
            {nextAction && (
              <div className="border-t pt-3">
                <div className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" /> Next action
                </div>
                <p>{nextAction.action ?? nextAction.suggestion ?? "—"}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="contacts">
        <TabsList>
          <TabsTrigger value="contacts">Contacts ({contacts.length})</TabsTrigger>
          <TabsTrigger value="activities">Activities ({activities.length})</TabsTrigger>
          <TabsTrigger value="notes">Notes ({notes.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="contacts">
          <Card className="shadow-card">
            <CardContent className="p-4">
              <form onSubmit={addContact} className="grid grid-cols-1 md:grid-cols-5 gap-2 mb-4">
                <Input
                  placeholder="Name"
                  value={newContact.name}
                  onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                  required
                />
                <Input
                  placeholder="Phone"
                  value={newContact.phone}
                  onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                />
                <Input
                  placeholder="Email"
                  value={newContact.email}
                  onChange={(e) => setNewContact({ ...newContact, email: e.target.value })}
                />
                <Input
                  placeholder="Position"
                  value={newContact.position}
                  onChange={(e) => setNewContact({ ...newContact, position: e.target.value })}
                />
                <Button type="submit">
                  <Plus className="h-4 w-4 mr-1" /> Add
                </Button>
              </form>
              {contacts.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">No contacts yet.</p>
              ) : (
                <div className="divide-y">
                  {contacts.map((c) => (
                    <div key={c.id} className="py-2 flex justify-between text-sm">
                      <div>
                        <div className="font-medium">{c.name}</div>
                        <div className="text-muted-foreground">
                          {c.position} · {c.email} · {c.phone}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={async () => {
                          await companiesApi.contacts.remove(id!, c.id);
                          load();
                        }}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activities">
          <Card className="shadow-card">
            <CardContent className="p-4">
              <form onSubmit={addActivity} className="grid grid-cols-1 md:grid-cols-[150px_1fr_150px_auto] gap-2 mb-4">
                <Select value={newActivity.type} onValueChange={(v) => setNewActivity({ ...newActivity, type: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ACTIVITY_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  placeholder="Note…"
                  value={newActivity.note}
                  onChange={(e) => setNewActivity({ ...newActivity, note: e.target.value })}
                />
                <Input
                  type="date"
                  value={newActivity.dueDate}
                  onChange={(e) => setNewActivity({ ...newActivity, dueDate: e.target.value })}
                  title="Due Date"
                />
                <Button type="submit">
                  <Plus className="h-4 w-4 mr-1" /> Log
                </Button>
              </form>
              {activities.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">No activities yet.</p>
              ) : (
                <div className="space-y-3">
                  {activities.map((a) => (
                    <div key={a.id} className="flex gap-3 text-sm p-3 border rounded-lg bg-card">
                      <Button
                        variant="ghost"
                        size="icon"
                        className={`mt-1 h-6 w-6 shrink-0 rounded-full border ${a.isCompleted ? 'bg-success text-success-foreground border-success' : 'border-muted-foreground/30'}`}
                        onClick={() => toggleActivity(a.id)}
                      >
                        {a.isCompleted && <Check className="h-3 w-3" />}
                      </Button>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <div className="font-semibold flex items-center gap-2">
                            {a.type}
                            {a.dueDate && (
                              <Badge variant="outline" className="text-[10px]">Due: {fmtCairo(a.dueDate)}</Badge>
                            )}
                          </div>
                          <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-destructive" onClick={() => removeActivity(a.id)}>
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                        <div className={`mt-1 ${a.isCompleted ? 'text-muted-foreground line-through' : ''}`}>{a.note}</div>
                        <div className="text-xs text-muted-foreground mt-2 flex justify-between">
                          <span>Created: {fmtCairo(a.createdAt)}</span>
                          {a.completedAt && <span>Completed: {fmtCairo(a.completedAt)}</span>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notes">
          <Card className="shadow-card">
            <CardContent className="p-4">
              <form onSubmit={addNote} className="flex gap-2 mb-4">
                <Input
                  placeholder="Write a note..."
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                />
                <Button type="submit" disabled={!newNote}>
                  <Plus className="h-4 w-4 mr-1" /> Add
                </Button>
              </form>
              {notes.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">No notes yet.</p>
              ) : (
                <div className="space-y-3">
                  {notes.map((n) => (
                    <div key={n.id} className="p-3 border rounded-lg bg-muted/20 text-sm flex justify-between">
                      <div>
                        <div className="whitespace-pre-wrap">{n.content}</div>
                        <div className="text-xs text-muted-foreground mt-2">
                          {fmtCairo(n.createdAt)}
                        </div>
                      </div>
                      <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-destructive shrink-0" onClick={() => removeNote(n.id)}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Info({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1">{children}</div>
    </div>
  );
}
