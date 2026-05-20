import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { companiesApi } from "@/lib/services";
import { apiErrorMessage } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, ChevronLeft, ChevronRight, Download, CheckSquare } from "lucide-react";
import { toast } from "sonner";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuPortal,
} from "@/components/ui/dropdown-menu";
import { usersApi } from "@/lib/services";
import { fmtCairo } from "@/lib/format";

interface Company {
  id: string;
  name: string;
  country?: string;
  stage?: CompanyStage;
  leadSource?: string;
  isActive?: boolean;
  createdAt?: string;
  ownerName?: string;
}

const PAGE_SIZE = 20;

export default function Companies() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [stage, setStage] = useState<string>("all");
  const [leadSource, setLeadSource] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [salesUsers, setSalesUsers] = useState<any[]>([]);

  useEffect(() => {
    usersApi.list().then(({ data }) => {
      const list = data?.items ?? data ?? [];
      setSalesUsers(list.filter((u: any) => u.role === "Sales"));
    }).catch(() => {});
  }, []);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await companiesApi.list({
        search: search || undefined,
        stage: stage !== "all" ? stage : undefined,
        leadSource: leadSource !== "all" ? leadSource : undefined,
        page,
        pageSize: PAGE_SIZE,
      });
      setCompanies(data.items ?? data ?? []);
      setTotal(data.total ?? data.totalCount ?? (data.items?.length ?? data?.length ?? 0));
    } catch (e) {
      toast.error(apiErrorMessage(e, "Failed to load companies"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, leadSource, page]);

  const handleExport = async () => {
    try {
      const response = await companiesApi.export({
        search: search || undefined,
        stage: stage !== "all" ? stage : undefined,
        leadSource: leadSource !== "all" ? leadSource : undefined,
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `Companies_Export_${new Date().getTime()}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (e) {
      toast.error("Failed to export companies");
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(companies.map((c) => c.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedIds([...selectedIds, id]);
    } else {
      setSelectedIds(selectedIds.filter((x) => x !== id));
    }
  };

  const doBulkAction = async (action: string, payload?: any) => {
    try {
      if (action === "delete") {
        if (!confirm("Are you sure you want to delete selected companies?")) return;
        await companiesApi.bulkDelete({ companyIds: selectedIds });
        toast.success("Companies deleted");
      } else if (action === "assign") {
        await companiesApi.bulkAssign({ companyIds: selectedIds, userId: payload });
        toast.success("Companies assigned");
      } else if (action === "stage") {
        await companiesApi.bulkStage({ companyIds: selectedIds, stage: payload });
        toast.success("Companies stage updated");
      }
      setSelectedIds([]);
      load();
    } catch (e) {
      toast.error(apiErrorMessage(e));
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div>
      <PageHeader
        title="Companies"
        description="Manage your accounts and pipeline stages."
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleExport}>
              <Download className="h-4 w-4 mr-2" /> Export
            </Button>
            <Button asChild>
              <Link to="/companies/new">
                <Plus className="h-4 w-4 mr-2" /> New Company
              </Link>
            </Button>
          </div>
        }
      />

      <Card className="shadow-card mb-4">
        <CardContent className="p-4 flex flex-wrap gap-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPage(1);
              load();
            }}
            className="flex-1 min-w-[240px] relative"
          >
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, phone…"
              className="pl-9"
            />
          </form>
          <Select value={stage} onValueChange={(v) => { setStage(v); setPage(1); }}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Stage" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All stages</SelectItem>
              {COMPANY_STAGES.map((s) => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={leadSource} onValueChange={(v) => { setLeadSource(v); setPage(1); }}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Source" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All sources</SelectItem>
              {LEAD_SOURCES.map((s) => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={() => { setPage(1); load(); }}>Apply</Button>
          {selectedIds.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" className="ml-auto">
                  <CheckSquare className="h-4 w-4 mr-2" /> Bulk Actions ({selectedIds.length})
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>Move to Stage</DropdownMenuSubTrigger>
                  <DropdownMenuPortal>
                    <DropdownMenuSubContent>
                      {COMPANY_STAGES.map((s) => (
                        <DropdownMenuItem key={s} onClick={() => doBulkAction("stage", s)}>{s}</DropdownMenuItem>
                      ))}
                    </DropdownMenuSubContent>
                  </DropdownMenuPortal>
                </DropdownMenuSub>
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>Assign to User</DropdownMenuSubTrigger>
                  <DropdownMenuPortal>
                    <DropdownMenuSubContent>
                      {salesUsers.map((u) => (
                        <DropdownMenuItem key={u.id} onClick={() => doBulkAction("assign", u.id)}>{u.name ?? u.email}</DropdownMenuItem>
                      ))}
                    </DropdownMenuSubContent>
                  </DropdownMenuPortal>
                </DropdownMenuSub>
                <DropdownMenuItem className="text-destructive" onClick={() => doBulkAction("delete")}>
                  Delete Selected
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </CardContent>
      </Card>

      <Card className="shadow-card">
        <CardContent className="p-0">
          {loading ? (
            <div className="p-4">
              <TableSkeleton />
            </div>
          ) : companies.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground">No companies found.</div>
          ) : (
            <div className="overflow-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/40">
                  <tr className="text-left text-muted-foreground">
                    <th className="py-3 px-4 w-10">
                      <Checkbox
                        checked={selectedIds.length > 0 && selectedIds.length === companies.length}
                        onCheckedChange={(c) => handleSelectAll(c as boolean)}
                      />
                    </th>
                    <th className="py-3 px-4 font-medium">Name</th>
                    <th className="py-3 px-4 font-medium">Country</th>
                    <th className="py-3 px-4 font-medium">Stage</th>
                    <th className="py-3 px-4 font-medium">Source</th>
                    <th className="py-3 px-4 font-medium">Owner</th>
                    <th className="py-3 px-4 font-medium">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {companies.map((c) => (
                    <tr key={c.id} className="border-t hover:bg-muted/30 transition-colors">
                      <td className="py-3 px-4">
                        <Checkbox
                          checked={selectedIds.includes(c.id)}
                          onCheckedChange={(ch) => handleSelectOne(c.id, ch as boolean)}
                        />
                      </td>
                      <td className="py-3 px-4 font-medium">
                        <Link to={`/companies/${c.id}`} className="hover:text-primary">{c.name}</Link>
                      </td>
                      <td className="py-3 px-4">{c.country ?? "—"}</td>
                      <td className="py-3 px-4">
                        {c.stage && (
                          <Badge variant="secondary" className={STAGE_COLORS[c.stage]}>{c.stage}</Badge>
                        )}
                      </td>
                      <td className="py-3 px-4">{c.leadSource ?? "—"}</td>
                      <td className="py-3 px-4">{c.ownerName ?? "—"}</td>
                      <td className="py-3 px-4 text-muted-foreground">{fmtCairo(c.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {!loading && companies.length > 0 && (
        <div className="flex items-center justify-between mt-4 text-sm text-muted-foreground">
          <div>Page {page} of {totalPages} · {total} total</div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button size="sm" variant="outline" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
