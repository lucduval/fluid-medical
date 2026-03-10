import { mutation } from "./_generated/server";
import { v } from "convex/values";
import { Id } from "./_generated/dataModel";

// Run this once to seed the database with existing spreadsheet data.
// Call via: npx convex run seed:seedData
export const seedData = mutation({
  args: {},
  handler: async (ctx) => {
    // Check if already seeded
    const existing = await ctx.db.query("doctors").collect();
    if (existing.length > 0) return { message: "Already seeded" };

    // Seed doctors
    const carl = await ctx.db.insert("doctors", {
      name: "Dr Carl Arndt",
      specialty: "Founder & General Medicine",
      role: "doctor",
      email: "carl@fluidmedical.co.za",
    });
    const mudi = await ctx.db.insert("doctors", {
      name: "Dr Mudiwa Llobell",
      specialty: "Sports & Exercise Medicine",
      role: "doctor",
      email: "mudiwa@fluidmedical.co.za",
    });
    const rosie = await ctx.db.insert("doctors", {
      name: "Dr Roseanne Allanson",
      specialty: "General Practice",
      role: "doctor",
      email: "roseanne@fluidmedical.co.za",
    });
    const maurice = await ctx.db.insert("doctors", {
      name: "Dr Maurice Human",
      specialty: "General Practice",
      role: "doctor",
      email: "maurice@fluidmedical.co.za",
    });
    const brad = await ctx.db.insert("doctors", {
      name: "Dr Brad Hudson",
      specialty: "Medical Aesthetics",
      role: "doctor",
      email: "brad@fluidmedical.co.za",
    });
    const lauren = await ctx.db.insert("doctors", {
      name: "Dr Lauren Pienaar",
      specialty: "General Practice",
      role: "doctor",
      email: "lauren@fluidmedical.co.za",
    });
    const raheez = await ctx.db.insert("doctors", {
      name: "Dr Raheez Morta",
      specialty: "General Practice",
      role: "doctor",
      email: "raheez@fluidmedical.co.za",
    });
    const nausheenah = await ctx.db.insert("doctors", {
      name: "Dr Nausheenah Parker",
      specialty: "General Practice",
      role: "doctor",
      email: "nausheenah@fluidmedical.co.za",
    });

    const doctorMap: Record<string, Id<"doctors">> = {
      Carl: carl,
      carl: carl,
      Mudi: mudi,
      mudi: mudi,
      Rosie: rosie,
      rosie: rosie,
      Maurice: maurice,
      maurice: maurice,
      Brad: brad,
      brad: brad,
      Lauren: lauren,
      lauren: lauren,
      Raheez: raheez,
      raheez: raheez,
      Nausheenah: nausheenah,
    };

    type SourceType = "NETWORK" | "WEBSITE" | "SOCIAL MEDIA" | "WALK IN" | "TELEPHONE" | "Word of Mouth" | "WhatsApp" | "Repeat" | "OTHER";
    type ServiceType = "HEALTH" | "AESTHETICS" | "SPORT" | "LONGEVITY";

    const rawData: Array<{
      date: string;
      name: string;
      source: string;
      serviceType: string;
      doctor: string;
      notes: string;
      paid: string | number;
    }> = [
      { date: "2026-02-05", name: "Dylan Wichman", source: "NETWORK", serviceType: "LONGEVITY", doctor: "Carl", notes: "", paid: 0 },
      { date: "2026-02-05", name: "Emile France", source: "NETWORK", serviceType: "SPORT", doctor: "Mudi", notes: "", paid: 1850 },
      { date: "2026-02-05", name: "Greg Moody", source: "NETWORK", serviceType: "SPORT", doctor: "Mudi", notes: "", paid: 900 },
      { date: "2026-02-05", name: "Precious Gotyana", source: "TELEPHONE", serviceType: "HEALTH", doctor: "Carl", notes: "", paid: 500 },
      { date: "2026-02-05", name: "Jason LeRoux", source: "NETWORK", serviceType: "HEALTH", doctor: "Carl", notes: "", paid: 350 },
      { date: "2026-02-05", name: "Isabella Studer", source: "Word of Mouth", serviceType: "HEALTH", doctor: "Carl", notes: "", paid: 2150 },
      { date: "2026-02-05", name: "Nolunga Ngcakane", source: "WALK IN", serviceType: "AESTHETICS", doctor: "Carl", notes: "", paid: 2000 },
      { date: "2026-02-05", name: "Courtney Fitchat", source: "NETWORK", serviceType: "AESTHETICS", doctor: "Carl", notes: "", paid: 0 },
      { date: "2026-02-05", name: "Cate Cook", source: "NETWORK", serviceType: "AESTHETICS", doctor: "Carl", notes: "", paid: 3800 },
      { date: "2026-02-05", name: "Tatum Knipe", source: "NETWORK", serviceType: "AESTHETICS", doctor: "Carl", notes: "", paid: 350 },
      { date: "2026-02-05", name: "Staffan Ofwerman", source: "WALK IN", serviceType: "HEALTH", doctor: "Carl", notes: "", paid: 0 },
      { date: "2026-02-05", name: "Devan Corke", source: "NETWORK", serviceType: "SPORT", doctor: "Mudi", notes: "", paid: 0 },
      { date: "2026-02-05", name: "Bevan Wildschutte", source: "TELEPHONE", serviceType: "HEALTH", doctor: "Maurice", notes: "", paid: 650 },
      { date: "2026-02-05", name: "Susan Gachui", source: "Word of Mouth", serviceType: "HEALTH", doctor: "Carl", notes: "Call", paid: 800 },
      { date: "2026-02-05", name: "Veronika Studer", source: "WALK IN", serviceType: "HEALTH", doctor: "Carl", notes: "", paid: 950 },
      { date: "2026-02-05", name: "Lisa Vanschoor", source: "TELEPHONE", serviceType: "HEALTH", doctor: "Carl", notes: "Tele", paid: 600 },
      { date: "2026-02-05", name: "Margot Dhoore", source: "TELEPHONE", serviceType: "HEALTH", doctor: "Carl", notes: "Tele", paid: 600 },
      { date: "2026-02-20", name: "Precious Gotyana", source: "TELEPHONE", serviceType: "SPORT", doctor: "Mudi", notes: "", paid: 0 },
      { date: "2026-02-20", name: "Kyle Cloete", source: "TELEPHONE", serviceType: "HEALTH", doctor: "Carl", notes: "", paid: 950 },
      { date: "2026-02-20", name: "Nicole Stoeder", source: "TELEPHONE", serviceType: "HEALTH", doctor: "Carl", notes: "", paid: 950 },
      { date: "2026-02-21", name: "Benhard Hess", source: "WALK IN", serviceType: "HEALTH", doctor: "Carl", notes: "", paid: 0 },
      { date: "2026-02-23", name: "Stephan Murray", source: "WEBSITE", serviceType: "HEALTH", doctor: "Carl", notes: "", paid: 500 },
      { date: "2026-02-23", name: "Rachael Flaherty", source: "WEBSITE", serviceType: "HEALTH", doctor: "Maurice", notes: "", paid: 1250 },
      { date: "2026-02-23", name: "Jelle Nyssen", source: "SOCIAL MEDIA", serviceType: "HEALTH", doctor: "Maurice", notes: "Tele", paid: 600 },
      { date: "2026-02-22", name: "Jonathan Fitzmaurice", source: "NETWORK", serviceType: "HEALTH", doctor: "Rosie", notes: "Call", paid: 1000 },
      { date: "2026-02-23", name: "Darren Keys", source: "TELEPHONE", serviceType: "HEALTH", doctor: "Maurice", notes: "", paid: 650 },
      { date: "2026-02-24", name: "Jonathan Fitzmaurice", source: "Repeat", serviceType: "HEALTH", doctor: "Rosie", notes: "", paid: 350 },
      { date: "2026-02-24", name: "Slade Du-Randt", source: "TELEPHONE", serviceType: "HEALTH", doctor: "Maurice", notes: "", paid: 850 },
      { date: "2026-02-25", name: "Jesse Klaaf", source: "TELEPHONE", serviceType: "SPORT", doctor: "Mudi", notes: "", paid: 500 },
      { date: "2026-02-26", name: "Emma Himpie", source: "Word of Mouth", serviceType: "HEALTH", doctor: "Carl", notes: "Tele", paid: 650 },
      { date: "2026-02-26", name: "Slade Du-Randt", source: "Repeat", serviceType: "HEALTH", doctor: "Carl", notes: "", paid: 450 },
      { date: "2026-02-27", name: "Franziska", source: "WALK IN", serviceType: "HEALTH", doctor: "Carl", notes: "", paid: 950 },
      { date: "2026-02-28", name: "Kwame Motjuwadi", source: "WEBSITE", serviceType: "HEALTH", doctor: "Carl", notes: "", paid: 750 },
      { date: "2026-02-28", name: "Kirstin Durant", source: "TELEPHONE", serviceType: "HEALTH", doctor: "Carl", notes: "", paid: 1400 },
      { date: "2026-03-02", name: "Benhard Hess", source: "Repeat", serviceType: "HEALTH", doctor: "Carl", notes: "", paid: 1350 },
      { date: "2026-03-02", name: "Nikita Bezuidenhout", source: "SOCIAL MEDIA", serviceType: "HEALTH", doctor: "Carl", notes: "", paid: 950 },
      { date: "2026-03-02", name: "Daniel Orban", source: "WALK IN", serviceType: "HEALTH", doctor: "Carl", notes: "", paid: 950 },
      { date: "2026-03-03", name: "Theo Daly", source: "TELEPHONE", serviceType: "HEALTH", doctor: "Carl", notes: "", paid: 950 },
      { date: "2026-03-03", name: "Shelendran Maistry", source: "TELEPHONE", serviceType: "HEALTH", doctor: "Carl", notes: "", paid: 950 },
      { date: "2026-03-04", name: "Given Teka", source: "TELEPHONE", serviceType: "HEALTH", doctor: "Carl", notes: "", paid: 500 },
      { date: "2026-03-04", name: "Levi Venkatrayadu", source: "TELEPHONE", serviceType: "HEALTH", doctor: "Carl", notes: "", paid: 1450 },
      { date: "2026-03-05", name: "Andre Thirion", source: "WEBSITE", serviceType: "LONGEVITY", doctor: "Carl", notes: "", paid: 1450 },
      { date: "2026-03-05", name: "Luke", source: "NETWORK", serviceType: "HEALTH", doctor: "Carl", notes: "", paid: 300 },
      { date: "2026-03-05", name: "Neomi", source: "NETWORK", serviceType: "AESTHETICS", doctor: "Carl", notes: "", paid: 500 },
      { date: "2026-03-05", name: "Jana", source: "NETWORK", serviceType: "AESTHETICS", doctor: "Carl", notes: "", paid: 2000 },
      { date: "2026-03-06", name: "Regan Van As", source: "NETWORK", serviceType: "HEALTH", doctor: "Carl", notes: "", paid: 750 },
      { date: "2026-03-06", name: "Nicole Stoeder", source: "Repeat", serviceType: "HEALTH", doctor: "Carl", notes: "", paid: 950 },
      { date: "2026-03-06", name: "Robyn", source: "NETWORK", serviceType: "AESTHETICS", doctor: "Maurice", notes: "", paid: 1920 },
      { date: "2026-03-07", name: "Margot Darier", source: "NETWORK", serviceType: "SPORT", doctor: "Mudi", notes: "", paid: 1200 },
      { date: "2026-03-09", name: "Kuzi Mademutsa", source: "SOCIAL MEDIA", serviceType: "HEALTH", doctor: "Carl", notes: "", paid: 600 },
      { date: "2026-03-09", name: "Caitlin Quinlan", source: "SOCIAL MEDIA", serviceType: "AESTHETICS", doctor: "Carl", notes: "", paid: 1800 },
      { date: "2026-03-09", name: "Emma Wilemse", source: "SOCIAL MEDIA", serviceType: "AESTHETICS", doctor: "Carl", notes: "", paid: 2700 },
      { date: "2026-03-09", name: "Stephanie Spowart", source: "NETWORK", serviceType: "HEALTH", doctor: "Carl", notes: "", paid: 3000 },
      { date: "2026-03-10", name: "Yannik Michael", source: "WEBSITE", serviceType: "SPORT", doctor: "Mudi", notes: "", paid: 0 },
    ];

    // Create contacts (deduplicated) and appointments
    const contactsByName = new Map<string, Id<"contacts">>();

    for (const row of rawData) {
      let contactId = contactsByName.get(row.name);
      if (!contactId) {
        const sourceVal = (["NETWORK","WEBSITE","SOCIAL MEDIA","WALK IN","TELEPHONE","Word of Mouth","WhatsApp","Repeat"].includes(row.source)
          ? row.source
          : "OTHER") as SourceType;
        contactId = await ctx.db.insert("contacts", {
          name: row.name,
          source: sourceVal,
          serviceType: row.serviceType as ServiceType,
          createdAt: new Date(row.date).getTime(),
        });
        contactsByName.set(row.name, contactId);
      }

      const doctorId = doctorMap[row.doctor];
      const notesLower = row.notes?.toLowerCase() ?? "";
      const visitType = notesLower === "call" ? "call" : notesLower === "tele" ? "tele" : "in-person";
      const amountPaid = typeof row.paid === "number" && row.paid > 0 ? row.paid : undefined;
      const paymentStatus = typeof row.paid === "string"
        ? "pending"
        : (row.paid === 0 ? "unpaid" : "paid");

      const sourceVal = (["NETWORK","WEBSITE","SOCIAL MEDIA","WALK IN","TELEPHONE","Word of Mouth","WhatsApp","Repeat"].includes(row.source)
        ? row.source
        : "OTHER") as SourceType;

      const apptId = await ctx.db.insert("appointments", {
        contactId,
        doctorId: doctorId || undefined,
        date: new Date(row.date).getTime(),
        serviceType: row.serviceType as ServiceType,
        visitType,
        amountPaid,
        paymentStatus,
        source: sourceVal,
        notes: row.notes || undefined,
      });

      // Create invoice if there was a payment
      if (amountPaid && amountPaid > 0) {
        await ctx.db.insert("invoices", {
          contactId,
          appointmentId: apptId,
          amount: amountPaid,
          status: "paid",
          issuedAt: new Date(row.date).getTime(),
        });
      } else if (paymentStatus === "pending") {
        await ctx.db.insert("invoices", {
          contactId,
          appointmentId: apptId,
          amount: 0,
          status: "pending",
          issuedAt: new Date(row.date).getTime(),
        });
      }
    }

    return { message: "Seed complete", contacts: contactsByName.size, appointments: rawData.length };
  },
});
