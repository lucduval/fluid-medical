import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("leads").order("desc").collect();
  },
});

export const get = query({
  args: { id: v.id("leads") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    email: v.optional(v.string()),
    phone: v.optional(v.string()),
    source: v.optional(
      v.union(
        v.literal("NETWORK"),
        v.literal("WEBSITE"),
        v.literal("SOCIAL MEDIA"),
        v.literal("WALK IN"),
        v.literal("TELEPHONE"),
        v.literal("Word of Mouth"),
        v.literal("WhatsApp"),
        v.literal("OTHER")
      )
    ),
    serviceInterest: v.optional(
      v.union(
        v.literal("HEALTH"),
        v.literal("AESTHETICS"),
        v.literal("SPORT"),
        v.literal("LONGEVITY")
      )
    ),
    status: v.union(
      v.literal("new"),
      v.literal("contacted"),
      v.literal("converted"),
      v.literal("lost")
    ),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("leads", {
      ...args,
      createdAt: Date.now(),
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("leads"),
    name: v.optional(v.string()),
    email: v.optional(v.string()),
    phone: v.optional(v.string()),
    source: v.optional(
      v.union(
        v.literal("NETWORK"),
        v.literal("WEBSITE"),
        v.literal("SOCIAL MEDIA"),
        v.literal("WALK IN"),
        v.literal("TELEPHONE"),
        v.literal("Word of Mouth"),
        v.literal("WhatsApp"),
        v.literal("OTHER")
      )
    ),
    serviceInterest: v.optional(
      v.union(
        v.literal("HEALTH"),
        v.literal("AESTHETICS"),
        v.literal("SPORT"),
        v.literal("LONGEVITY")
      )
    ),
    status: v.optional(
      v.union(
        v.literal("new"),
        v.literal("contacted"),
        v.literal("converted"),
        v.literal("lost")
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
  args: { id: v.id("leads") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
