import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { initializeBot } from "./bot";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Initialize Discord Bot
  try {
    const botClient = await initializeBot();
    console.log("Discord bot initialized successfully");

    // Bot Status Endpoint
    app.get(api.bot.status.path, (req, res) => {
      res.json({
        online: botClient.isReady(),
        uptime: botClient.uptime ?? 0,
        latency: botClient.ws.ping,
      });
    });

  } catch (error) {
    console.error("Failed to initialize Discord bot:", error);
    // Continue running the server even if bot fails, but status will reflect it
    app.get(api.bot.status.path, (req, res) => {
      res.json({
        online: false,
        uptime: 0,
        latency: 0,
      });
    });
  }

  // API Routes
  app.get(api.tickets.list.path, async (req, res) => {
    const status = req.query.status as "open" | "closed" | undefined;
    const tickets = await storage.getTickets(status);
    res.json(tickets);
  });

  app.get(api.tickets.get.path, async (req, res) => {
    const id = Number(req.params.id);
    const ticket = await storage.getTicket(id);
    if (!ticket) {
      return res.status(404).json({ message: "Ticket not found" });
    }
    res.json(ticket);
  });

  return httpServer;
}
