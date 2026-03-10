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

const SOURCES = [
  "NETWORK",
  "WEBSITE",
  "SOCIAL MEDIA",
  "WALK IN",
  "TELEPHONE",
  "Word of Mouth",
  "WhatsApp",
  "Repeat",
  "OTHER",
] as const;

const SERVICE_TYPES = ["HEALTH", "AESTHETICS", "SPORT", "LONGEVITY"] as const;

type ContactSource = (typeof SOURCES)[number];
type ContactService = (typeof SERVICE_TYPES)[number];

type Contact = {
  _id: Id<"contacts">;
  name: string;
  email?: string;
  phone?: string;
  source?: ContactSource;
  serviceType?: ContactService;
  notes?: string;
  createdAt: number;
};

const EMPTY_FORM = {
  name: "",
  email: "",
  phone: "",
  source: "",
  serviceType: "",
  notes: "",
};

export default function ContactsPage() {
  const contacts = useQuery(api.contacts.list);
  const createContact = useMutation(api.contacts.create);
  const updateContact = useMutation(api.contacts.update);
  const deleteContact = useMutation(api.contacts.remove);

  const [search, setSearch] = useState("");
  const [filterService, setFilterService] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const filtered = (contacts ?? []).filter((c) => {
    const matchSearch =
      !search ||
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.email ?? "").toLowerCase().includes(search.toLowerCase()) ||
      (c.phone ?? "").includes(search);
    const matchService =
      filterService === "all" || c.serviceType === filterService;
    return matchSearch && matchService;
  });

  function openCreate() {
    setEditingContact(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  }

  function openEdit(contact: Contact) {
    setEditingContact(contact);
    setForm({
      name: contact.name,
      email: contact.email ?? "",
      phone: contact.phone ?? "",
      source: contact.source ?? "",
      serviceType: contact.serviceType ?? "",
      notes: contact.notes ?? "",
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
        source: (form.source as ContactSource) || undefined,
        serviceType: (form.serviceType as ContactService) || undefined,
        notes: form.notes || undefined,
      };
      if (editingContact) {
        await updateContact({ id: editingContact._id, ...payload });
      } else {
        await createContact(payload);
      }
      setDialogOpen(false);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: Id<"contacts">) {
    if (!confirm("Delete this contact?")) return;
    await deleteContact({ id });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Contacts"
        description={`${contacts?.length ?? 0} patients on record`}
        action={
          <Button
            onClick={openCreate}
            className="bg-[#5c6340] hover:bg-[#3d4228] text-white gap-2"
          >
            <Plus className="h-4 w-4" /> Add Contact
          </Button>
        }
      />

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7280]" />
          <Input
            placeholder="Search by name, email or phone…"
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
      </div>

      {/* Table */}
      <div className="rounded-xl border border-[#e5e3de] bg-white shadow-sm overflow-hidden">
        {contacts === undefined ? (
          <div className="flex items-center justify-center py-16">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#5c6340] border-t-transparent" />
          </div>
        ) : filtered.length === 0 ? (
          <p className="py-16 text-center text-sm text-[#6b7280]">
            {search || filterService !== "all"
              ? "No contacts match your filters."
              : "No contacts yet. Add your first one."}
          </p>
        ) : (
          <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-sm">
            <thead>
              <tr className="border-b border-[#e5e3de] bg-[#f8f7f4]">
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#6b7280]">Name</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#6b7280]">Contact</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#6b7280]">Source</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#6b7280]">Service</th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-[#6b7280]">Added</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0efeb]">
              {filtered.map((contact) => (
                <tr key={contact._id} className="hover:bg-[#fafaf8] transition-colors">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f0efeb] text-xs font-semibold text-[#5c6340]">
                        {contact.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-[#1a1a1a]">{contact.name}</p>
                        {contact.notes && (
                          <p className="text-xs text-[#6b7280] truncate max-w-[180px]">{contact.notes}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-[#6b7280]">
                    <div>{contact.email || "—"}</div>
                    <div className="text-xs">{contact.phone || ""}</div>
                  </td>
                  <td className="px-5 py-3 text-[#6b7280]">{contact.source || "—"}</td>
                  <td className="px-5 py-3">
                    <ServiceBadge type={contact.serviceType} />
                  </td>
                  <td className="px-5 py-3 text-[#6b7280]">
                    {format(new Date(contact.createdAt), "d MMM yyyy")}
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
                        <DropdownMenuItem onClick={() => openEdit(contact)}>
                          <Pencil className="mr-2 h-4 w-4" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-red-600"
                          onClick={() => handleDelete(contact._id)}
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
              {editingContact ? "Edit Contact" : "New Contact"}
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
                <Label>Service Type</Label>
                <Select
                  value={form.serviceType}
                  onValueChange={(v) => setForm((f) => ({ ...f, serviceType: v ?? "" }))}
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
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={!form.name.trim() || submitting}
              className="bg-[#5c6340] hover:bg-[#3d4228] text-white"
            >
              {submitting ? "Saving…" : editingContact ? "Save Changes" : "Add Contact"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
