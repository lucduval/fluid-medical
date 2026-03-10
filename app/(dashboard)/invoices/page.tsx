"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { PageHeader } from "@/components/page-header";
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

const PAYMENT_STATUSES = ["paid", "unpaid", "pending"] as const;

const PAYMENT_STYLES: Record<string, string> = {
  paid: "bg-green-50 text-green-700",
  unpaid: "bg-red-50 text-red-700",
  pending: "bg-yellow-50 text-yellow-700",
};

const EMPTY_FORM = {
  contactId: "" as string,
  amount: "" as string,
  status: "paid" as "paid" | "unpaid" | "pending",
  notes: "",
};

export default function InvoicesPage() {
  const invoices = useQuery(api.invoices.list);
  const contacts = useQuery(api.contacts.list);
  const createInvoice = useMutation(api.invoices.create);
  const updateInvoice = useMutation(api.invoices.update);
  const deleteInvoice = useMutation(api.invoices.remove);

  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<Id<"invoices"> | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const filtered = (invoices ?? []).filter((inv) => {
    const matchSearch =
      !search ||
      inv.contact?.name?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || inv.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const totalPaid = filtered
    .filter((i) => i.status === "paid")
    .reduce((sum, i) => sum + i.amount, 0);
  const totalOutstanding = filtered
    .filter((i) => i.status !== "paid")
    .reduce((sum, i) => sum + i.amount, 0);

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  }

  function openEdit(inv: (typeof filtered)[number]) {
    setEditingId(inv._id);
    setForm({
      contactId: inv.contactId,
      amount: inv.amount.toString(),
      status: inv.status,
      notes: inv.notes ?? "",
    });
    setDialogOpen(true);
  }

  async function handleSubmit() {
    if (!form.contactId || !form.amount) return;
    setSubmitting(true);
    try {
      const payload = {
        contactId: form.contactId as Id<"contacts">,
        amount: Number(form.amount),
        status: form.status,
        notes: form.notes || undefined,
      };
      if (editingId) {
        await updateInvoice({ id: editingId, ...payload });
      } else {
        await createInvoice(payload);
      }
      setDialogOpen(false);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: Id<"invoices">) {
    if (!confirm("Delete this invoice?")) return;
    await deleteInvoice({ id });
  }

  async function quickUpdateStatus(id: Id<"invoices">, status: "paid" | "unpaid" | "pending") {
    await updateInvoice({ id, status });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Invoices"
        description="Track payments and outstanding balances"
        action={
          <Button
            onClick={openCreate}
            className="bg-[#5c6340] hover:bg-[#3d4228] text-white gap-2"
          >
            <Plus className="h-4 w-4" /> Add Invoice
          </Button>
        }
      />

      {/* Summary */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#e5e3de] bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-[#6b7280]">Total Revenue</p>
          <p className="mt-2 text-2xl font-bold text-[#1a1a1a] font-serif">
            R {totalPaid.toLocaleString()}
          </p>
          <p className="mt-0.5 text-xs text-[#6b7280]">Paid invoices in view</p>
        </div>
        <div className="rounded-xl border border-[#e5e3de] bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wider text-[#6b7280]">Outstanding</p>
          <p className="mt-2 text-2xl font-bold text-red-600 font-serif">
            R {totalOutstanding.toLocaleString()}
          </p>
          <p className="mt-0.5 text-xs text-[#6b7280]">Unpaid / pending</p>
        </div>
        <div className="rounded-xl border border-[#e5e3de] bg-white p-5 shadow-sm col-span-2 sm:col-span-1">
          <p className="text-xs font-medium uppercase tracking-wider text-[#6b7280]">Total Invoices</p>
          <p className="mt-2 text-2xl font-bold text-[#1a1a1a] font-serif">
            {filtered.length}
          </p>
          <p className="mt-0.5 text-xs text-[#6b7280]">
            {(invoices ?? []).filter((i) => i.status === "paid").length} paid ·{" "}
            {(invoices ?? []).filter((i) => i.status !== "paid").length} outstanding
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7280]" />
          <Input
            placeholder="Search by patient name…"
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
            {PAYMENT_STATUSES.map((s) => (
              <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-[#e5e3de] bg-white shadow-sm overflow-hidden">
        {invoices === undefined ? (
          <div className="flex items-center justify-center py-16">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#5c6340] border-t-transparent" />
          </div>
        ) : filtered.length === 0 ? (
          <p className="py-16 text-center text-sm text-[#6b7280]">
            {search || filterStatus !== "all" ? "No invoices match your filters." : "No invoices yet."}
          </p>
        ) : (
          <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-sm">
            <thead>
              <tr className="border-b border-[#e5e3de] bg-[#f8f7f4]">
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#6b7280]">#</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#6b7280]">Patient</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#6b7280]">Issued</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#6b7280]">Amount</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#6b7280]">Status</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#6b7280]">Notes</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0efeb]">
              {filtered.map((inv, i) => (
                <tr key={inv._id} className="hover:bg-[#fafaf8] transition-colors">
                  <td className="px-5 py-3 text-[#6b7280] font-mono text-xs">
                    #{String(filtered.length - i).padStart(4, "0")}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#f0efeb] text-xs font-semibold text-[#5c6340]">
                        {inv.contact?.name?.charAt(0) ?? "?"}
                      </div>
                      <span className="font-medium text-[#1a1a1a]">
                        {inv.contact?.name ?? "Unknown"}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-[#6b7280] whitespace-nowrap">
                    {format(new Date(inv.issuedAt), "d MMM yyyy")}
                  </td>
                  <td className="px-5 py-3 font-semibold text-[#1a1a1a]">
                    R {inv.amount.toLocaleString()}
                  </td>
                  <td className="px-5 py-3">
                    <Select
                      value={inv.status}
                      onValueChange={(v) => { if (v) quickUpdateStatus(inv._id, v as "paid" | "unpaid" | "pending"); }}
                    >
                      <SelectTrigger className={cn("h-7 w-28 text-xs border-0 shadow-none capitalize", PAYMENT_STYLES[inv.status])}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {PAYMENT_STATUSES.map((s) => (
                          <SelectItem key={s} value={s} className="capitalize text-xs">{s}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="px-5 py-3 text-[#6b7280] max-w-[160px] truncate">
                    {inv.notes || "—"}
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
                        <DropdownMenuItem onClick={() => openEdit(inv)}>
                          <Pencil className="mr-2 h-4 w-4" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-red-600"
                          onClick={() => handleDelete(inv._id)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-[#e5e3de] bg-[#f8f7f4]">
                <td colSpan={3} className="px-5 py-3 text-xs font-semibold text-[#6b7280] uppercase tracking-wider">
                  Total
                </td>
                <td className="px-5 py-3 font-bold text-[#1a1a1a]">
                  R {filtered.reduce((s, i) => s + i.amount, 0).toLocaleString()}
                </td>
                <td colSpan={3} />
              </tr>
            </tfoot>
          </table>
          </div>
        )}
      </div>

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif">
              {editingId ? "Edit Invoice" : "New Invoice"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Patient *</Label>
              <Select
                value={form.contactId}
                onValueChange={(v) => setForm((f) => ({ ...f, contactId: v ?? "" }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select patient" />
                </SelectTrigger>
                <SelectContent>
                  {(contacts ?? []).map((c) => (
                    <SelectItem key={c._id} value={c._id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Amount (ZAR) *</Label>
                <Input
                  type="number"
                  value={form.amount}
                  onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                  placeholder="e.g. 950"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Status</Label>
                <Select
                  value={form.status}
                  onValueChange={(v) => { if (v) setForm((f) => ({ ...f, status: v as typeof PAYMENT_STATUSES[number] })); }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PAYMENT_STATUSES.map((s) => (
                      <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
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
              disabled={!form.contactId || !form.amount || submitting}
              className="bg-[#5c6340] hover:bg-[#3d4228] text-white"
            >
              {submitting ? "Saving…" : editingId ? "Save Changes" : "Add Invoice"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
