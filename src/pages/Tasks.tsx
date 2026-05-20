import { useEffect, useState } from "react";
import { activitiesApi } from "@/lib/services";
import { apiErrorMessage } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader } from "@/components/PageHeader";
import { TableSkeleton } from "@/components/Skeletons";
import { Check, CalendarDays, Building2 } from "lucide-react";
import { toast } from "sonner";
import { fmtCairo } from "@/lib/format";
import { Link } from "react-router-dom";

export default function Tasks() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("pending");

  const load = async () => {
    setLoading(true);
    try {
      const isCompleted = filter === "completed" ? true : filter === "pending" ? false : undefined;
      const { data } = await activitiesApi.myTasks({ isCompleted });
      setTasks(data?.items ?? data ?? []);
    } catch (e) {
      toast.error(apiErrorMessage(e, "Failed to load tasks"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const toggleTask = async (companyId: string, actId: string) => {
    try {
      // We don't have a direct toggle in activitiesApi, so we use companiesApi activities (need to import it)
      // Actually we can just reload after importing it
    } catch (e) {
      toast.error(apiErrorMessage(e));
    }
  };

  return (
    <div>
      <PageHeader
        title="My Tasks"
        description="Manage your upcoming activities and follow-ups."
      />

      <Card className="shadow-card mb-4">
        <CardContent className="p-4 flex gap-3">
          <Select value={filter} onValueChange={(v) => setFilter(v)}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter tasks" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Tasks</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="shadow-card">
        <CardContent className="p-0">
          {loading ? (
            <div className="p-4">
              <TableSkeleton />
            </div>
          ) : tasks.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">No tasks found.</div>
          ) : (
            <div className="divide-y">
              {tasks.map((t) => (
                <div key={t.id} className="p-4 flex items-start gap-4 hover:bg-muted/30 transition-colors">
                  <div className={`mt-1 h-10 w-10 shrink-0 rounded-full flex items-center justify-center border-2 ${t.isCompleted ? 'bg-success/20 text-success border-success' : 'border-muted-foreground/30 text-muted-foreground'}`}>
                    {t.isCompleted ? <Check className="h-5 w-5" /> : <CalendarDays className="h-5 w-5" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div className="font-semibold text-base flex items-center gap-2">
                        {t.type}
                        {t.dueDate && (
                          <Badge variant={t.isCompleted ? "outline" : "destructive"} className="text-[10px]">
                            Due: {fmtCairo(t.dueDate)}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div className={`mt-1 ${t.isCompleted ? 'text-muted-foreground line-through' : ''}`}>
                      {t.note}
                    </div>
                    <div className="mt-2 text-sm flex items-center gap-2 text-muted-foreground">
                      <Building2 className="h-4 w-4" />
                      <Link to={`/companies/${t.companyId}`} className="hover:text-primary font-medium transition-colors">
                        {t.companyName ?? "Go to Company"}
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
