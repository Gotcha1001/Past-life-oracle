import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    clerkId: v.string(),
    email: v.string(),
    name: v.string(),
    imageUrl: v.optional(v.string()),
    createdAt: v.number(),
  }).index("by_clerk_id", ["clerkId"]),

  pastLives: defineTable({
    userId: v.string(),
    answers: v.array(v.string()),  // answers to the 10 questions
    eraId: v.number(),             // was colorUsed (the numeric id)
    eraName: v.string(),           // was colorName  e.g. "Ancient Egypt"
    eraYear: v.string(),           // NEW — e.g. "3000 BCE"
    storyTitle: v.string(),        // was scrollTitle
    identity: v.string(),          // NEW — e.g. "Lin Bao, a silk merchant"
    story: v.string(),             // was scroll — the main narrative
    soulLesson: v.string(),        // NEW — the karmic lesson
    createdAt: v.number(),
  }).index("by_user", ["userId"]),
});