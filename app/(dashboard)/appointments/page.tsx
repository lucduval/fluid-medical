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

const SERVICE_TYPES = ["HEALTH", "AESTHETICS", "SPORT", "LONGEVITY"] as const;
const VISIT_TYPES = ["in-person", "call", "tele"] as const;
const PAYMENT_STATUSES = ["paid", "unpaid", "pending"] as const;

type ServiceType = (typeof SERVICE_TYPES)[number];
type VisitType = (typeof VISIT_TYPES)[number];
type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

const PAYMENT_STYLES: Record<string, string> = {
  paid: "bg-green-50 text-green-700",
  unpaid: "bg-red-50 text-red-700",
  pending: "bg-yellow-50 text-yellow-700",
};

const VISIT_LABELS: Record<string, string> = {
  "in-person": "In Person",
  call: "Call-out",
  tele: "Tele",
};

const EMPTY_FORM = {
  contactId: "",
  doctorId: "",
  date: new Date().toISOString().split("T")[0],
  serviceType: "",
  visitType: "in-person" as VisitType,
  amountPaid: "",
  paymentStatus: "paid" as PaymentStatus,
  notes: "",
  source: "",
};

export default function AppointmentsPage() {
  const appointments = useQuery(api.appointments.list);
  const contacts = useQuery(api.contacts.list);
  const doctors = useQuery(api.doctors.list);
  const createAppointment = useMutation(api.appointments.create);
  const updateAppointment = useMutation(api.appointments.update);
  const deleteAppointment = useMutation(api.appointments.remove);

  const [search, setSearch] = useState("");
  const [filterService, setFilterService] = useState("all");
  const [filterDoctor, setFilterDoctor] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<Id<"appointments"> | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const filtered = (appointments ?? []).filter((a) => {
    const matchSearch =
      !search ||
      (a.contact?.name ?? "").toLowerCase().includes(search.toLowerCase()) ||
      (a.doctor?.name ?? "").toLowerCase().includes(search.toLowerCase());
    const matchService =
      filterService === "all" || a.serviceType === filterService;
    const matchDoctor =
      filterDoctor === "all" || a.doctorId === filterDoctor;
    return matchSearch && matchService && matchDoctor;
  });

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  }

  function openEdit(appt: (typeof filtered)[number]) {
    setEditingId(appt._id);
    setForm({
      contactId: appt.contactId,
      doctorId: appt.doctorId ?? "",
      date: new Date(appt.date).toISOString().split("T")[0],
      serviceType: appt.serviceType ?? "",
      visitType: appt.visitType,
      amountPaid: appt.amountPaid?.toString() ?? "",
      paymentStatus: appt.paymentStatus,
      notes: appt.notes ?? "",
      source: appt.source ?? "",
    });
    setDialogOpen(true);
  }

  async function handleSubmit() {
    if (!form.contactId) return;
    setSubmitting(true);
    try {
      const payload = {
        contactId: form.contactId as Id<"contacts">,
        doctorId: form.doctorId ? (form.doctorId as Id<"doctors">) : undefined,
        date: new Date(form.date).getTime(),
        serviceType: (form.serviceType as ServiceType) || undefined,
        visitType: form.visitType,
        amountPaid: form.amountPaid ? Number(form.amountPaid) : undefined,
        paymentStatus: form.paymentStatus,
        notes: form.notes || undefined,
        source: form.source || undefined,
      };
      if (editingId) {
        await updateAppointment({ id: editingId, ...payload });
      } else {
        await createAppointment(payload);
      }
      setDialogOpen(false);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: Id<"appointments">) {
    if (!confirm("Delete this appointment?")) return;
    await deleteAppointment({ id });
  }

  const totalRevenue = filtered
    .filter((a) => a.paymentStatus === "paid")
    .reduce((sum, a) => sum + (a.amountPaid ?? 0), 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Appointments"
        description={`${appointments?.length ?? 0} total visits recorded`}
        action={
          <Button
            onClick={openCreate}
            className="bg-[#5c6340] hover:bg-[#3d4228] text-white gap-2"
          >
            <Plus className="h-4 w-4" /> Add Appointment
          </Button>
        }
      />

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7280]" />
          <Input
            placeholder="Search patient or doctor…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-white"
          />
        </div>
        <Select value={filterService} onValueChange={(v) => setFilterService(v ?? "all")}>
          <SelectTrigger className="w-44 bg-white">
            <SelectValue placeholder="All services" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All services</SelectItem>
            {SERVICE_TYPES.map((s) => (
              <SelectItem key={s} value={s}>{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterDoctor} onValueChange={(v) => setFilterDoctor(v ?? "all")}>
          <SelectTrigger className="w-44 bg-white">
            <SelectValue placeholder="All doctors" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All doctors</SelectItem>
            {(doctors ?? []).map((d) => (
              <SelectItem key={d._id} value={d._id}>{d.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        {filtered.length > 0 && (
          <span className="ml-auto text-sm font-medium text-[#6b7280]">
            Total paid:{" "}
            <span className="text-[#1a1a1a] font-semibold">
              R {totalRevenue.toLocaleString()}
            </span>
          </span>
        )}
      </div>

      {/* Table */}
      <div className="rounded-xl border border-[#e5e3de] bg-white shadow-sm overflow-hidden">
        {appointments === undefined ? (
          <div className="flex items-center justify-center py-16">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#5c6340] border-t-transparent" />
          </div>
        ) : filtered.length === 0 ? (
          <p className="py-16 text-center text-sm text-[#6b7280]">
            {search || filterService !== "all" || filterDoctor !== "all"
              ? "No appointments match your filters."
              : "No appointments yet."}
          </p>
        ) : (
          <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead>
              <tr className="border-b border-[#e5e3de] bg-[#f8f7f4]">
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#6b7280]">Date</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#6b7280]">Patient</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#6b7280]">Doctor</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#6b7280]">Service</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#6b7280]">Type</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#6b7280]">Amount</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#6b7280]">Payment</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0efeb]">
              {filtered.map((appt) => (
                <tr key={appt._id} className="hover:bg-[#fafaf8] transition-colors">
                  <td className="px-5 py-3 text-[#6b7280] whitespace-nowrap">
                    {format(new Date(appt.date), "d MMM yyyy")}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#f0efeb] text-xs font-semibold text-[#5c6340]">
                        {(appt.contact?.name ?? "?").charAt(0)}
                      </div>
                      <span className="font-medium text-[#1a1a1a]">
                        {appt.contact?.name ?? "Unknown"}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-[#6b7280]">
                    {appt.doctor?.name ?? "—"}
                  </td>
                  <td className="px-5 py-3">
                    <ServiceBadge type={appt.serviceType} />
                  </td>
                  <td className="px-5 py-3 text-[#6b7280]">
                    {VISIT_LABELS[appt.visitType] ?? appt.visitType}
                  </td>
                  <td className="px-5 py-3 font-medium text-[#1a1a1a]">
                    {appt.amountPaid ? `R ${appt.amountPaid.toLocaleString()}` : "—"}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-xs font-medium capitalize",
                        PAYMENT_STYLES[appt.paymentStatus]
                      )}
                    >
                      {appt.paymentStatus}
                    </span>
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
                        <DropdownMenuItem onClick={() => openEdit(appt)}>
                          <Pencil className="mr-2 h-4 w-4" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-red-600"
                          onClick={() => handleDelete(appt._id)}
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
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-serif">
              {editingId ? "Edit Appointment" : "New Appointment"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-3">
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
              <div className="space-y-1.5">
                <Label>Doctor</Label>
                <Select
                  value={form.doctorId}
                  onValueChange={(v) => setForm((f) => ({ ...f, doctorId: v ?? "" }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select doctor" />
                  </SelectTrigger>
                  <SelectContent>
                    {(doctors ?? []).map((d) => (
                      <SelectItem key={d._id} value={d._id}>{d.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Date *</Label>
                <Input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Visit Type</Label>
                <Select
                  value={form.visitType}
                  onValueChange={(v) => { if (v) setForm((f) => ({ ...f, visitType: v as VisitType })); }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {VISIT_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>{VISIT_LABELS[t]}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Service Type</Label>
                <Select
                  value={form.serviceType}
                  onValueChange={(v) => setForm((f) => ({ ...f, serviceType: v ?? "" }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select service" />
                  </SelectTrigger>
                  <SelectContent>
                    {SERVICE_TYPES.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Payment Status</Label>
                <Select
                  value={form.paymentStatus}
                  onValueChange={(v) => { if (v) setForm((f) => ({ ...f, paymentStatus: v as PaymentStatus })); }}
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
              <Label>Amount Paid (ZAR)</Label>
              <Input
                type="number"
                value={form.amountPaid}
                onChange={(e) => setForm((f) => ({ ...f, amountPaid: e.target.value }))}
                placeholder="e.g. 950"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Notes</Label>
              <Textarea
                value={form.notes}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                placeholder="Any clinical notes…"
                rows={2}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button
              onClick={handleSubmit}
              disabled={!form.contactId || submitting}
              className="bg-[#5c6340] hover:bg-[#3d4228] text-white"
            >
              {submitting ? "Saving…" : editingId ? "Save Changes" : "Add Appointment"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
