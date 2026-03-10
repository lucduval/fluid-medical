import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: {},
  handler: async (ctx) => {
    const invoices = await ctx.db.query("invoices").order("desc").collect();
    const enriched = await Promise.all(
      invoices.map(async (inv) => {
        const contact = await ctx.db.get(inv.contactId);
        return { ...inv, contact };
      })
    );
    return enriched;
  },
});

export const get = query({
  args: { id: v.id("invoices") },
  handler: async (ctx, args) => {
    const inv = await ctx.db.get(args.id);
    if (!inv) return null;
    const contact = await ctx.db.get(inv.contactId);
    return { ...inv, contact };
  },
});

export const create = mutation({
  args: {
    contactId: v.id("contacts"),
    appointmentId: v.optional(v.id("appointments")),
    amount: v.number(),
    status: v.union(
      v.literal("paid"),
      v.literal("unpaid"),
      v.literal("pending")
    ),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("invoices", {
      ...args,
      issuedAt: Date.now(),
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("invoices"),
    contactId: v.optional(v.id("contacts")),
    appointmentId: v.optional(v.id("appointments")),
    amount: v.optional(v.number()),
    status: v.optional(
      v.union(
        v.literal("paid"),
        v.literal("unpaid"),
        v.literal("pending")
      )
    ),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { id, ...fields } = args;
    await ctx.db.patch(id, fields);
  },
});

export const remove = mutation({
  args: { id: v.id("invoices") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
