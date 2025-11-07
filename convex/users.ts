import { query, mutation, QueryCtx, MutationCtx } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";

export const currentUser = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return null;
    }
    const user = await ctx.db.get(userId);
    if (!user) {
      return null;
    }
    
    // Get user profile
    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();
    
    return { ...user, profile };
  },
});

export const getAllUsers = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return [];
    }
    
    const users = await ctx.db.query("users").collect();
    const profiles = await ctx.db.query("userProfiles").collect();
    
    return users
      .filter(user => user._id !== userId)
      .map(user => {
        const profile = profiles.find(p => p.userId === user._id);
        return {
          ...user,
          profile: profile || {
            displayName: user.name || user.email || "User",
            status: "offline",
            lastSeen: Date.now(),
          }
        };
      });
  },
});

export const createUserProfile = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }
    
    const user = await ctx.db.get(userId);
    if (!user) {
      throw new Error("User not found");
    }
    
    // Check if profile already exists
    const existingProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();
    
    if (existingProfile) {
      return existingProfile._id;
    }
    
    // Create new profile
    const profileId = await ctx.db.insert("userProfiles", {
      userId,
      displayName: user.name || user.email || "User",
      status: "online" as const,
      lastSeen: Date.now(),
    });
    
    return profileId;
  },
});

export const updateProfile = mutation({
  args: {
    displayName: v.optional(v.string()),
    avatar: v.optional(v.id("_storage")),
    status: v.optional(v.union(v.literal("online"), v.literal("offline"), v.literal("away"))),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }
    
    let profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();
    
    if (!profile) {
      // Create new profile
      await ctx.db.insert("userProfiles", {
        userId,
        displayName: args.displayName || "User",
        status: args.status || "online",
        lastSeen: Date.now(),
        ...(args.avatar && { avatar: args.avatar }),
      });
    } else {
      // Update existing profile
      await ctx.db.patch(profile._id, {
        ...(args.displayName && { displayName: args.displayName }),
        ...(args.avatar && { avatar: args.avatar }),
        ...(args.status && { status: args.status }),
        lastSeen: Date.now(),
      });
    }
  },
});

export const getAvatarUrl = query({
  args: { storageId: v.id("_storage") },
  handler: async (ctx, args) => {
    return await ctx.storage.getUrl(args.storageId);
  },
});
