import { db } from "./db";
import {
  tickets,
  messages,
  type Ticket,
  type InsertTicket,
  type Message,
  type InsertMessage,
  type TicketStatus,
} from "@shared/schema";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // Tickets
  getTickets(status?: TicketStatus): Promise<Ticket[]>;
  getTicket(id: number): Promise<(Ticket & { messages: Message[] }) | undefined>;
  getTicketByUserId(userId: string): Promise<Ticket | undefined>; // Get active ticket for user
  getTicketByThreadId(threadId: string): Promise<Ticket | undefined>;
  createTicket(ticket: InsertTicket): Promise<Ticket>;
  updateTicketStatus(id: number, status: TicketStatus, reason?: string): Promise<Ticket>;
  claimTicket(id: number, staffId: string): Promise<Ticket>;
  updateTicketCategory(id: number, category: string): Promise<Ticket>;
  
  // Messages
  createMessage(message: InsertMessage): Promise<Message>;
  getMessages(ticketId: number): Promise<Message[]>;
}

export class DatabaseStorage implements IStorage {
  async getTickets(status?: TicketStatus): Promise<Ticket[]> {
    const query = db.select().from(tickets);
    if (status) {
      query.where(eq(tickets.status, status));
    }
    return await query.orderBy(desc(tickets.createdAt));
  }

  async getTicket(id: number): Promise<(Ticket & { messages: Message[] }) | undefined> {
    const ticket = await db.query.tickets.findFirst({
      where: eq(tickets.id, id),
      with: {
        messages: {
          orderBy: (messages, { asc }) => [asc(messages.createdAt)],
        },
      },
    });
    return ticket;
  }

  async getTicketByUserId(userId: string): Promise<Ticket | undefined> {
    return await db.query.tickets.findFirst({
      where: and(eq(tickets.userId, userId), eq(tickets.status, "open")),
    });
  }

  async getTicketByThreadId(threadId: string): Promise<Ticket | undefined> {
    return await db.query.tickets.findFirst({
      where: eq(tickets.discordThreadId, threadId),
    });
  }

  async createTicket(ticket: InsertTicket): Promise<Ticket> {
    const [newTicket] = await db.insert(tickets).values(ticket).returning();
    return newTicket;
  }

  async updateTicketStatus(id: number, status: TicketStatus, reason?: string): Promise<Ticket> {
    const [updated] = await db
      .update(tickets)
      .set({ 
        status, 
        closureReason: reason,
        closedAt: status === "closed" ? new Date() : null 
      })
      .where(eq(tickets.id, id))
      .returning();
    return updated;
  }

  async claimTicket(id: number, staffId: string): Promise<Ticket> {
    const [updated] = await db
      .update(tickets)
      .set({ claimedBy: staffId })
      .where(eq(tickets.id, id))
      .returning();
    return updated;
  }

  async updateTicketCategory(id: number, category: string): Promise<Ticket> {
    const [updated] = await db
      .update(tickets)
      .set({ category })
      .where(eq(tickets.id, id))
      .returning();
    return updated;
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const [newMessage] = await db.insert(messages).values(message).returning();
    return newMessage;
  }

  async getMessages(ticketId: number): Promise<Message[]> {
    return await db
      .select()
      .from(messages)
      .where(eq(messages.ticketId, ticketId))
      .orderBy(messages.createdAt);
  }
}

export const storage = new DatabaseStorage();
