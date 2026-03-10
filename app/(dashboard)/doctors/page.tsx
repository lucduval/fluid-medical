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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Plus, Search, MoreHorizontal, Pencil, Trash2, Stethoscope, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

const SPECIALTIES = [
  "General Practice",
  "Sports & Exercise Medicine",
  "Medical Aesthetics",
  "Longevity Medicine",
  "General Surgery",
  "Other",
];

type Doctor = {
  _id: Id<"doctors">;
  name: string;
  specialty?: string;
  email?: string;
  phone?: string;
  role: "doctor" | "admin";
  clerkUserId?: string;
};

const EMPTY_FORM = {
  name: "",
  specialty: "",
  email: "",
  phone: "",
  role: "doctor" as "doctor" | "admin",
};

export default function DoctorsPage() {
  const doctors = useQuery(api.doctors.list);
  const createDoctor = useMutation(api.doctors.create);
  const updateDoctor = useMutation(api.doctors.update);
  const deleteDoctor = useMutation(api.doctors.remove);

  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const filtered = (doctors ?? []).filter(
    (d) =>
      !search ||
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.specialty?.toLowerCase().includes(search.toLowerCase())
  );

  function openCreate() {
    setEditingDoctor(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  }

  function openEdit(doctor: Doctor) {
    setEditingDoctor(doctor);
    setForm({
      name: doctor.name,
      specialty: doctor.specialty ?? "",
      email: doctor.email ?? "",
      phone: doctor.phone ?? "",
      role: doctor.role,
    });
    setDialogOpen(true);
  }

  async function handleSubmit() {
    if (!form.name.trim()) return;
    setSubmitting(true);
    try {
      const payload = {
        name: form.name,
        specialty: form.specialty || undefined,
        email: form.email || undefined,
        phone: form.phone || undefined,
        role: form.role,
      };
      if (editingDoctor) {
        await updateDoctor({ id: editingDoctor._id, ...payload });
      } else {
        await createDoctor(payload);
      }
      setDialogOpen(false);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: Id<"doctors">) {
    if (!confirm("Delete this team member?")) return;
    await deleteDoctor({ id });
  }

  const doctorCount = (doctors ?? []).filter((d) => d.role === "doctor").length;
  const adminCount = (doctors ?? []).filter((d) => d.role === "admin").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Doctors & Staff"
        description={`${doctorCount} doctors · ${adminCount} admin staff`}
        action={
          <Button
            onClick={openCreate}
            className="bg-[#5c6340] hover:bg-[#3d4228] text-white gap-2"
          >
            <Plus className="h-4 w-4" /> Add Member
          </Button>
        }
      />

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7280]" />
        <Input
          placeholder="Search team members…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 bg-white"
        />
      </div>

      {/* Cards grid */}
      {doctors === undefined ? (
        <div className="flex items-center justify-center py-16">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#5c6340] border-t-transparent" />
        </div>
      ) : filtered.length === 0 ? (
        <p className="py-16 text-center text-sm text-[#6b7280]">
          {search ? "No team members match your search." : "No team members yet."}
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((doctor) => (
            <div
              key={doctor._id}
              className="relative rounded-xl border border-[#e5e3de] bg-white p-5 shadow-sm hover:shadow-md transition-shadow"
            >
              {/* Actions */}
              <div className="absolute right-3 top-3">
                <DropdownMenu>
                  <DropdownMenuTrigger
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md hover:bg-[#f0efeb] transition-colors"
                    aria-label="Actions"
                  >
                    <MoreHorizontal className="h-4 w-4 text-[#6b7280]" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => openEdit(doctor)}>
                      <Pencil className="mr-2 h-4 w-4" /> Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="text-red-600"
                      onClick={() => handleDelete(doctor._id)}
                    >
                      <Trash2 className="mr-2 h-4 w-4" /> Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {/* Avatar + Name */}
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#f0efeb] text-lg font-bold text-[#5c6340]">
                  {doctor.name.replace("Dr ", "").charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-[#1a1a1a]">{doctor.name}</p>
                  {doctor.specialty && (
                    <p className="text-xs text-[#6b7280]">{doctor.specialty}</p>
                  )}
                </div>
              </div>

              {/* Role badge */}
              <div className="mt-4 flex items-center gap-2">
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
                    doctor.role === "doctor"
                      ? "bg-[#f0efeb] text-[#5c6340]"
                      : "bg-blue-50 text-blue-700"
                  )}
                >
                  {doctor.role === "doctor" ? (
                    <Stethoscope className="h-3 w-3" />
                  ) : (
                    <ShieldCheck className="h-3 w-3" />
                  )}
                  {doctor.role === "doctor" ? "Doctor" : "Admin"}
                </span>
              </div>

              {/* Contact info */}
              {(doctor.email || doctor.phone) && (
                <div className="mt-3 space-y-1 border-t border-[#f0efeb] pt-3">
                  {doctor.email && (
                    <p className="text-xs text-[#6b7280] truncate">{doctor.email}</p>
                  )}
                  {doctor.phone && (
                    <p className="text-xs text-[#6b7280]">{doctor.phone}</p>
                  )}
                </div>
              )}

              {/* Clerk linked indicator */}
              {doctor.clerkUserId && (
                <p className="mt-2 text-xs text-green-600 font-medium">● Linked to account</p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif">
              {editingDoctor ? "Edit Team Member" : "Add Team Member"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Full Name *</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Dr Jane Smith"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Role</Label>
                <Select
                  value={form.role}
                  onValueChange={(v) => { if (v) setForm((f) => ({ ...f, role: v as "doctor" | "admin" })); }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="doctor">Doctor</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Specialty</Label>
                <Select
                  value={form.specialty}
                  onValueChange={(v) => setForm((f) => ({ ...f, specialty: v ?? "" }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select specialty" />
                  </SelectTrigger>
                  <SelectContent>
                    {SPECIALTIES.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Email</Label>
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="dr.name@fluidmedical.co.za"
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
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button
              onClick={handleSubmit}
              disabled={!form.name.trim() || submitting}
              className="bg-[#5c6340] hover:bg-[#3d4228] text-white"
            >
              {submitting ? "Saving…" : editingDoctor ? "Save Changes" : "Add Member"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
