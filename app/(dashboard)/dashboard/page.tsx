"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import {
  Users,
  TrendingUp,
  Phone,
  Video,
  CalendarDays,
  Banknote,
} from "lucide-react";
import { format } from "date-fns";

const SERVICE_COLORS: Record<string, string> = {
  HEALTH: "#5c6340",
  AESTHETICS: "#8a9465",
  SPORT: "#3d4228",
  LONGEVITY: "#b5bc9a",
  Unknown: "#d4d9c6",
};

function StatCard({
  label,
  value,
  icon: Icon,
  sub,
}: {
  label: string;
  value: string | number;
  icon: React.ElementType;
  sub?: string;
}) {
  return (
    <div className="rounded-xl border border-[#e5e3de] bg-white px-4 py-3.5 shadow-sm">
      <div className="flex items-center gap-2 mb-2">
        <div className="rounded-md bg-[#f0efeb] p-1.5 shrink-0">
          <Icon className="h-3.5 w-3.5 text-[#5c6340]" />
        </div>
        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9ca3af] leading-tight">
          {label}
        </p>
      </div>
      <p className="text-2xl font-bold text-[#1a1a1a] font-serif leading-none">
        {value}
      </p>
      {sub && (
        <p className="mt-1 text-[11px] text-[#9ca3af]">{sub}</p>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const stats = useQuery(api.appointments.stats);
  const appointments = useQuery(api.appointments.list);
  const contacts = useQuery(api.contacts.list);
  const leads = useQuery(api.leads.list);
  const invoices = useQuery(api.invoices.list);

  const isLoading =
    stats === undefined ||
    appointments === undefined ||
    contacts === undefined ||
    leads === undefined ||
    invoices === undefined;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#5c6340] border-t-transparent" />
      </div>
    );
  }

  const serviceTypeData = Object.entries(stats.byServiceType).map(
    ([name, count]) => ({ name, count })
  );

  const revenueByServiceData = Object.entries(stats.revenueByServiceType).map(
    ([name, amount]) => ({ name, amount })
  );

  const pendingRevenue = invoices
    .filter((i) => i.status === "pending" || i.status === "unpaid")
    .reduce((sum, i) => sum + i.amount, 0);

  const newLeads = leads.filter((l) => l.status === "new").length;

  const recentAppointments = (appointments ?? []).slice(0, 8);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-serif text-2xl font-bold text-[#1a1a1a] sm:text-3xl">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-[#6b7280]">
          {format(new Date(), "EEEE, d MMMM yyyy")}
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        <StatCard
          label="Unique Patients"
          value={stats.uniquePatients}
          icon={Users}
          sub={`${stats.totalAppointments} total visits`}
        />
        <StatCard
          label="Total Revenue"
          value={`R ${stats.totalRevenue.toLocaleString()}`}
          icon={Banknote}
          sub="Paid invoices"
        />
        <StatCard
          label="Appointments"
          value={stats.totalAppointments}
          icon={CalendarDays}
          sub="All time"
        />
        <StatCard
          label="Active Leads"
          value={newLeads}
          icon={TrendingUp}
          sub={`${leads.length} total leads`}
        />
        <StatCard
          label="Call-outs"
          value={stats.callOuts}
          icon={Phone}
          sub="House calls"
        />
        <StatCard
          label="Tele-consults"
          value={stats.teles}
          icon={Video}
          sub="Remote consults"
        />
      </div>

      {/* Charts */}
      <div className="grid gap-4 sm:grid-cols-2">
        {/* Revenue by Service */}
        <div className="rounded-xl border border-[#e5e3de] bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-serif text-lg font-semibold text-[#1a1a1a]">
            Revenue by Service Type
          </h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={revenueByServiceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0efeb" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: "#6b7280" }}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#6b7280" }}
                tickFormatter={(v) => `R${(v / 1000).toFixed(0)}k`}
              />
              <Tooltip
                formatter={(v) => [`R ${Number(v).toLocaleString()}`, "Revenue"]}
                contentStyle={{
                  borderRadius: 8,
                  border: "1px solid #e5e3de",
                  fontSize: 12,
                }}
              />
              <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                {revenueByServiceData.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={SERVICE_COLORS[entry.name] ?? "#5c6340"}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Patients by Service Type */}
        <div className="rounded-xl border border-[#e5e3de] bg-white p-6 shadow-sm">
          <h2 className="mb-4 font-serif text-lg font-semibold text-[#1a1a1a]">
            Visits by Service Type
          </h2>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={serviceTypeData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={3}
                dataKey="count"
                nameKey="name"
              >
                {serviceTypeData.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={SERVICE_COLORS[entry.name] ?? "#5c6340"}
                  />
                ))}
              </Pie>
              <Legend
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: 12 }}
              />
              <Tooltip
                formatter={(v, name) => [Number(v), name]}
                contentStyle={{
                  borderRadius: 8,
                  border: "1px solid #e5e3de",
                  fontSize: 12,
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Appointments */}
      <div className="rounded-xl border border-[#e5e3de] bg-white shadow-sm">
        <div className="border-b border-[#e5e3de] px-6 py-4">
          <h2 className="font-serif text-lg font-semibold text-[#1a1a1a]">
            Recent Appointments
          </h2>
        </div>
        <div className="divide-y divide-[#f0efeb]">
          {recentAppointments.length === 0 ? (
            <p className="px-6 py-8 text-center text-sm text-[#6b7280]">
              No appointments yet.
            </p>
          ) : (
            recentAppointments.map((appt) => (
              <div
                key={appt._id}
                className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f0efeb] text-xs font-semibold text-[#5c6340]">
                    {appt.contact?.name?.charAt(0) ?? "?"}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#1a1a1a]">
                      {appt.contact?.name ?? "Unknown"}
                    </p>
                    <p className="truncate text-xs text-[#6b7280]">
                      {appt.doctor?.name ?? "—"} ·{" "}
                      {format(new Date(appt.date), "d MMM yyyy")}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span
                    className={`hidden sm:inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      appt.serviceType === "HEALTH"
                        ? "bg-[#f0efeb] text-[#5c6340]"
                        : appt.serviceType === "AESTHETICS"
                        ? "bg-[#fdf2f8] text-[#9333ea]"
                        : appt.serviceType === "SPORT"
                        ? "bg-[#eff6ff] text-[#3b82f6]"
                        : "bg-[#f0fdf4] text-[#16a34a]"
                    }`}
                  >
                    {appt.serviceType}
                  </span>
                  <span className="text-sm font-semibold text-[#1a1a1a]">
                    {appt.amountPaid
                      ? `R ${appt.amountPaid.toLocaleString()}`
                      : appt.paymentStatus === "pending"
                      ? "Pending"
                      : "—"}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
