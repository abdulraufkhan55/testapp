import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";

export const getConversations = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return [];
    }
    
    const allConversations = await ctx.db.query("conversations").collect();
    const conversations = allConversations.filter(conv => 
      conv.participants.includes(userId)
    );
    
    const conversationsWithDetails = await Promise.all(
      conversations.map(async (conversation) => {
        // Get other participants
        const otherParticipants = conversation.participants.filter(p => p !== userId);
        const participants = await Promise.all(
          otherParticipants.map(async (participantId) => {
            const user = await ctx.db.get(participantId);
            const profile = await ctx.db
              .query("userProfiles")
              .withIndex("by_user", (q) => q.eq("userId", participantId))
              .unique();
            return { ...user, profile };
          })
        );
        
        // Get last message
        const lastMessage = await ctx.db
          .query("messages")
          .withIndex("by_conversation", (q) => q.eq("conversationId", conversation._id))
          .order("desc")
          .first();
        
        return {
          ...conversation,
          participants,
          lastMessage,
        };
      })
    );
    
    return conversationsWithDetails.sort((a, b) => 
      (b.lastMessageTime || b._creationTime) - (a.lastMessageTime || a._creationTime)
    );
  },
});

export const createDirectConversation = mutation({
  args: {
    participantId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }
    
    // Check if conversation already exists
    const existingConversation = await ctx.db
      .query("conversations")
      .filter((q) => 
        q.and(
          q.eq(q.field("type"), "direct"),
          q.eq(q.field("participants"), [userId, args.participantId])
        )
      )
      .first();
    
    if (existingConversation) {
      return existingConversation._id;
    }
    
    // Also check reverse order
    const existingConversationReverse = await ctx.db
      .query("conversations")
      .filter((q) => 
        q.and(
          q.eq(q.field("type"), "direct"),
          q.eq(q.field("participants"), [args.participantId, userId])
        )
      )
      .first();
    
    if (existingConversationReverse) {
      return existingConversationReverse._id;
    }
    
    // Create new conversation
    const conversationId = await ctx.db.insert("conversations", {
      type: "direct",
      participants: [userId, args.participantId],
      createdBy: userId,
    });
    
    return conversationId;
  },
});

export const createGroupConversation = mutation({
  args: {
    name: v.string(),
    participantIds: v.array(v.id("users")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }
    
    const participants = [userId, ...args.participantIds];
    
    const conversationId = await ctx.db.insert("conversations", {
      name: args.name,
      type: "group",
      participants,
      createdBy: userId,
    });
    
    return conversationId;
  },
});
