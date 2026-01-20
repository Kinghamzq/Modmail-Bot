import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===

export const tickets = pgTable("tickets", {
  id: serial("id").primaryKey(),
  discordThreadId: text("discord_thread_id"), // Nullable initially if we create DB record before thread
  userId: text("user_id").notNull(),
  username: text("username").notNull(),
  status: text("status", { enum: ["open", "closed"] }).default("open").notNull(),
  claimedBy: text("claimed_by"), // ID of the staff member who claimed it
  category: text("category"), // "Support" or "Report"
  closureReason: text("closure_reason"),
  metadata: jsonb("metadata"), // Store extra info like avatar URL
  createdAt: timestamp("created_at").defaultNow(),
  closedAt: timestamp("closed_at"),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  ticketId: integer("ticket_id").notNull(),
  messageId: text("message_id").notNull(), // Discord message ID
  senderId: text("sender_id").notNull(),
  senderName: text("sender_name").notNull(),
  content: text("content").notNull(),
  attachments: jsonb("attachments").default([]), // Array of attachment URLs
  isStaff: boolean("is_staff").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// === RELATIONS ===

export const ticketsRelations = relations(tickets, ({ many }) => ({
  messages: many(messages),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  ticket: one(tickets, {
    fields: [messages.ticketId],
    references: [tickets.id],
  }),
}));

// === BASE SCHEMAS ===

export const insertTicketSchema = createInsertSchema(tickets).omit({ 
  id: true, 
  createdAt: true,
  closedAt: true 
});

export const insertMessageSchema = createInsertSchema(messages).omit({ 
  id: true, 
  createdAt: true 
});

// === EXPLICIT API CONTRACT TYPES ===

export type Ticket = typeof tickets.$inferSelect;
export type InsertTicket = z.infer<typeof insertTicketSchema>;

export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;

export type TicketStatus = "open" | "closed";

// Response types
export type TicketWithMessages = Ticket & { messages: Message[] };

// Query params
export interface TicketQueryParams {
  status?: TicketStatus;
  limit?: number;
  offset?: number;
}
