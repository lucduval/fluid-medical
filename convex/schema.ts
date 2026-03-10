import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  doctors: defineTable({
    name: v.string(),
    specialty: v.optional(v.string()),
    clerkUserId: v.optional(v.string()),
    role: v.union(v.literal("doctor"), v.literal("admin")),
    email: v.optional(v.string()),
    phone: v.optional(v.string()),
  }).index("by_clerk_user", ["clerkUserId"]),

  contacts: defineTable({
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
        v.literal("Repeat"),
        v.literal("OTHER")
      )
    ),
    serviceType: v.optional(
      v.union(
        v.literal("HEALTH"),
        v.literal("AESTHETICS"),
        v.literal("SPORT"),
        v.literal("LONGEVITY")
      )
    ),
    notes: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_name", ["name"])
    .index("by_service_type", ["serviceType"]),

  leads: defineTable({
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
    createdAt: v.number(),
  })
    .index("by_status", ["status"])
    .index("by_name", ["name"]),

  appointments: defineTable({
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
  })
    .index("by_contact", ["contactId"])
    .index("by_doctor", ["doctorId"])
    .index("by_date", ["date"]),

  invoices: defineTable({
    contactId: v.id("contacts"),
    appointmentId: v.optional(v.id("appointments")),
    amount: v.number(),
    status: v.union(
      v.literal("paid"),
      v.literal("unpaid"),
      v.literal("pending")
    ),
    issuedAt: v.number(),
    notes: v.optional(v.string()),
  })
    .index("by_contact", ["contactId"])
    .index("by_status", ["status"]),
});
