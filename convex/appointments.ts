import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: {},
  handler: async (ctx) => {
    const appointments = await ctx.db
      .query("appointments")
      .order("desc")
      .collect();

    const enriched = await Promise.all(
      appointments.map(async (appt) => {
        const contact = await ctx.db.get(appt.contactId);
        const doctor = appt.doctorId ? await ctx.db.get(appt.doctorId) : null;
        return { ...appt, contact, doctor };
      })
    );
    return enriched;
  },
});

export const get = query({
  args: { id: v.id("appointments") },
  handler: async (ctx, args) => {
    const appt = await ctx.db.get(args.id);
    if (!appt) return null;
    const contact = await ctx.db.get(appt.contactId);
    const doctor = appt.doctorId ? await ctx.db.get(appt.doctorId) : null;
    return { ...appt, contact, doctor };
  },
});

export const create = mutation({
  args: {
    contactId: v.id("contacts"),
    doctorId: v.optional(v.id("doctors")),
    date: v.number(),
    serviceType: v.optional(
      v.union(
        v.literal("HEALTH"),
        v.literal("AESTHETICS"),
        v.literal("SPORT"),
        v.literal("LONGEVITY")
      )
    ),
    visitType: v.union(
      v.literal("in-person"),
      v.literal("call"),
      v.literal("tele")
    ),
    amountPaid: v.optional(v.number()),
    paymentStatus: v.union(
      v.literal("paid"),
      v.literal("unpaid"),
      v.literal("pending")
    ),
    notes: v.optional(v.string()),
    source: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("appointments", args);
  },
});

export const update = mutation({
  args: {
    id: v.id("appointments"),
    contactId: v.optional(v.id("contacts")),
    doctorId: v.optional(v.id("doctors")),
    date: v.optional(v.number()),
    serviceType: v.optional(
      v.union(
        v.literal("HEALTH"),
        v.literal("AESTHETICS"),
        v.literal("SPORT"),
        v.literal("LONGEVITY")
      )
    ),
    visitType: v.optional(
      v.union(
        v.literal("in-person"),
        v.literal("call"),
        v.literal("tele")
      )
    ),
    amountPaid: v.optional(v.number()),
    paymentStatus: v.optional(
      v.union(
        v.literal("paid"),
        v.literal("unpaid"),
        v.literal("pending")
      )
    ),
    notes: v.optional(v.string()),
    source: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { id, ...fields } = args;
    await ctx.db.patch(id, fields);
  },
});

export const remove = mutation({
  args: { id: v.id("appointments") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});

export const stats = query({
  args: {},
  handler: async (ctx) => {
    const appointments = await ctx.db.query("appointments").collect();

    const totalRevenue = appointments
      .filter((a) => a.paymentStatus === "paid")
      .reduce((sum, a) => sum + (a.amountPaid ?? 0), 0);

    const byServiceType = appointments.reduce(
      (acc, a) => {
        const type = a.serviceType ?? "Unknown";
        acc[type] = (acc[type] ?? 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    const revenueByServiceType = appointments
      .filter((a) => a.paymentStatus === "paid")
      .reduce(
        (acc, a) => {
          const type = a.serviceType ?? "Unknown";
          acc[type] = (acc[type] ?? 0) + (a.amountPaid ?? 0);
          return acc;
        },
        {} as Record<string, number>
      );

    const callOuts = appointments.filter(
      (a) => a.visitType === "call"
    ).length;
    const teles = appointments.filter(
      (a) => a.visitType === "tele"
    ).length;

    const uniquePatientIds = new Set(
      appointments.map((a) => a.contactId.toString())
    );

    return {
      totalAppointments: appointments.length,
      totalRevenue,
      byServiceType,
      revenueByServiceType,
      callOuts,
      teles,
      uniquePatients: uniquePatientIds.size,
    };
  },
});
