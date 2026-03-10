"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { PageHeader } from "@/components/page-header";
import { ServiceBadge } from "@/components/service-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Plus, Search, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

const SOURCES = [
  "NETWORK",
  "WEBSITE",
  "SOCIAL MEDIA",
  "WALK IN",
  "TELEPHONE",
  "Word of Mouth",
  "WhatsApp",
  "OTHER",
] as const;

const SERVICE_TYPES = ["HEALTH", "AESTHETICS", "SPORT", "LONGEVITY"] as const;

const STATUSES = ["new", "contacted", "converted", "lost"] as const;

const STATUS_STYLES: Record<string, string> = {
  new: "bg-blue-50 text-blue-700",
  contacted: "bg-yellow-50 text-yellow-700",
  converted: "bg-green-50 text-green-700",
  lost: "bg-red-50 text-red-700",
};

type Lead = {
  _id: Id<"leads">;
  name: string;
  email?: string;
  phone?: string;
  source?: (typeof SOURCES)[number];
  serviceInterest?: (typeof SERVICE_TYPES)[number];
  status: "new" | "contacted" | "converted" | "lost";
  notes?: string;
  createdAt: number;
};

const EMPTY_FORM = {
  name: "",
  email: "",
  phone: "",
  source: "" as string,
  serviceInterest: "" as string,
  status: "new" as Lead["status"],
  notes: "",
};

export default function LeadsPage() {
  const leads = useQuery(api.leads.list);
  const createLead = useMutation(api.leads.create);
  const updateLead = useMutation(api.leads.update);
  const deleteLead = useMutation(api.leads.remove);

  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const filtered = (leads ?? []).filter((l) => {
    const matchSearch =
      !search ||
      l.name.toLowerCase().includes(search.toLowerCase()) ||
      (l.email ?? "").toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || l.status === filterStatus;
    return matchSearch && matchStatus;
  });

  // Counts per status
  const counts = STATUSES.reduce(
    (acc, s) => {
      acc[s] = (leads ?? []).filter((l) => l.status === s).length;
      return acc;
    },
    {} as Record<string, number>
  );

  function openCreate() {
    setEditingLead(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  }

  function openEdit(lead: Lead) {
    setEditingLead(lead);
    setForm({
      name: lead.name,
      email: lead.email ?? "",
      phone: lead.phone ?? "",
      source: lead.source ?? "",
      serviceInterest: lead.serviceInterest ?? "",
      status: lead.status,
      notes: lead.notes ?? "",
    });
    setDialogOpen(true);
  }

  async function handleSubmit() {
    if (!form.name.trim()) return;
    setSubmitting(true);
    try {
      const payload = {
        name: form.name,
        email: form.email || undefined,
        phone: form.phone || undefined,
        source: (form.source || undefined) as Lead["source"],
        serviceInterest: (form.serviceInterest || undefined) as Lead["serviceInterest"],
        status: form.status,
        notes: form.notes || undefined,
      };
      if (editingLead) {
        await updateLead({ id: editingLead._id, ...payload });
      } else {
        await createLead(payload);
      }
      setDialogOpen(false);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: Id<"leads">) {
    if (!confirm("Delete this lead?")) return;
    await deleteLead({ id });
  }

  async function quickUpdateStatus(id: Id<"leads">, status: Lead["status"]) {
    await updateLead({ id, status });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Leads"
        description="Track prospective patients through the pipeline"
        action={
          <Button
            onClick={openCreate}
            className="bg-[#5c6340] hover:bg-[#3d4228] text-white gap-2"
          >
            <Plus className="h-4 w-4" /> Add Lead
          </Button>
        }
      />

      {/* Status Summary Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setFilterStatus(filterStatus === s ? "all" : s)}
            className={cn(
              "rounded-lg border p-4 text-left transition-all hover:shadow-sm",
              filterStatus === s
                ? "border-[#5c6340] bg-[#5c6340] text-white"
                : "border-[#e5e3de] bg-white"
            )}
          >
            <p className={cn("text-2xl font-bold font-serif", filterStatus === s ? "text-white" : "text-[#1a1a1a]")}>
              {counts[s]}
            </p>
            <p className={cn("text-xs font-medium capitalize mt-0.5", filterStatus === s ? "text-white/80" : "text-[#6b7280]")}>
              {s}
            </p>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7280]" />
          <Input
            placeholder="Search leads…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-white"
          />
        </div>
        <Select value={filterStatus} onValueChange={(v) => setFilterStatus(v ?? "all")}>
          <SelectTrigger className="w-40 bg-white">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-[#e5e3de] bg-white shadow-sm overflow-hidden">
        {leads === undefined ? (
          <div className="flex items-center justify-center py-16">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#5c6340] border-t-transparent" />
          </div>
        ) : filtered.length === 0 ? (
          <p className="py-16 text-center text-sm text-[#6b7280]">
            {search || filterStatus !== "all" ? "No leads match your filters." : "No leads yet. Add your first one."}
          </p>
        ) : (
          <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead>
              <tr className="border-b border-[#e5e3de] bg-[#f8f7f4]">
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#6b7280]">Name</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#6b7280]">Contact</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#6b7280]">Source</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#6b7280]">Interest</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#6b7280]">Status</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#6b7280]">Added</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0efeb]">
              {filtered.map((lead) => (
                <tr key={lead._id} className="hover:bg-[#fafaf8] transition-colors">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f0efeb] text-xs font-semibold text-[#5c6340]">
                        {lead.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-[#1a1a1a]">{lead.name}</p>
                        {lead.notes && (
                          <p className="text-xs text-[#6b7280] truncate max-w-[180px]">{lead.notes}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-[#6b7280]">
                    <div>{lead.email || "—"}</div>
                    <div className="text-xs">{lead.phone || ""}</div>
                  </td>
                  <td className="px-5 py-3 text-[#6b7280]">{lead.source || "—"}</td>
                  <td className="px-5 py-3">
                    <ServiceBadge type={lead.serviceInterest} />
                  </td>
                  <td className="px-5 py-3">
                    <Select
                      value={lead.status}
                      onValueChange={(v) => { if (v) quickUpdateStatus(lead._id, v as Lead["status"]); }}
                    >
                      <SelectTrigger className={cn("h-7 w-32 text-xs border-0 shadow-none", STATUS_STYLES[lead.status])}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STATUSES.map((s) => (
                          <SelectItem key={s} value={s} className="capitalize text-xs">{s}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="px-5 py-3 text-[#6b7280]">
                    {format(new Date(lead.createdAt), "d MMM yyyy")}
                  </td>
                  <td className="px-5 py-3">
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-[#f0efeb] transition-colors"
                        aria-label="Actions"
                      >
                        <MoreHorizontal className="h-4 w-4 text-[#6b7280]" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openEdit(lead)}>
                          <Pencil className="mr-2 h-4 w-4" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-red-600"
                          onClick={() => handleDelete(lead._id)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        )}
      </div>

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif">
              {editingLead ? "Edit Lead" : "New Lead"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Full Name *</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Jane Smith"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Email</Label>
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="jane@example.com"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Phone</Label>
                <Input
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  placeholder="082 000 0000"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Source</Label>
                <Select
                  value={form.source}
                  onValueChange={(v) => setForm((f) => ({ ...f, source: v ?? "" }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select source" />
                  </SelectTrigger>
                  <SelectContent>
                    {SOURCES.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Service Interest</Label>
                <Select
                  value={form.serviceInterest}
                  onValueChange={(v) => setForm((f) => ({ ...f, serviceInterest: v ?? "" }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {SERVICE_TYPES.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
                <Select
                  value={form.status}
                  onValueChange={(v) => { if (v) setForm((f) => ({ ...f, status: v as Lead["status"] })); }}
                >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUSES.map((s) => (
                    <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Notes</Label>
              <Textarea
                value={form.notes}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                placeholder="Any additional notes…"
                rows={2}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button
              onClick={handleSubmit}
              disabled={!form.name.trim() || submitting}
              className="bg-[#5c6340] hover:bg-[#3d4228] text-white"
            >
              {submitting ? "Saving…" : editingLead ? "Save Changes" : "Add Lead"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
