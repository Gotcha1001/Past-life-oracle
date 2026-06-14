import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const savePastLife = mutation({
  args: {
    answers: v.array(v.string()),
    eraId: v.number(),
    eraName: v.string(),
    eraYear: v.string(),
    storyTitle: v.string(),
    identity: v.string(),
    story: v.string(),
    soulLesson: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    return await ctx.db.insert("pastLives", {
      userId: identity.subject,
      ...args,
      createdAt: Date.now(),
    });
  },
});

export const getUserPastLives = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    return await ctx.db
      .query("pastLives")
      .withIndex("by_user", (q) => q.eq("userId", identity.subject))
      .order("desc")
      .collect();
  },
});

export const deletePastLife = mutation({
  args: { id: v.id("pastLives") },
  handler: async (ctx, { id }) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const pastLife = await ctx.db.get(id);
    if (!pastLife || pastLife.userId !== identity.subject) {
      throw new Error("Not authorized");
    }

    await ctx.db.delete(id);
  },
});