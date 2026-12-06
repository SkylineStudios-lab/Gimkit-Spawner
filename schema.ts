import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const botSessions = pgTable("bot_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  gameId: text("game_id").notNull(),
  botName: text("bot_name").notNull(),
  totalBots: integer("total_bots").notNull(),
  connectedBots: integer("connected_bots").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

export const botConnections = pgTable("bot_connections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").notNull().references(() => botSessions.id),
  botName: text("bot_name").notNull(),
  status: text("status").notNull(), // 'connecting' | 'connected' | 'error' | 'disconnected'
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertBotSessionSchema = createInsertSchema(botSessions).pick({
  gameId: true,
  botName: true,
  totalBots: true,
});

export const insertBotConnectionSchema = createInsertSchema(botConnections).pick({
  sessionId: true,
  botName: true,
  status: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type BotSession = typeof botSessions.$inferSelect;
export type InsertBotSession = z.infer<typeof insertBotSessionSchema>;
export type BotConnection = typeof botConnections.$inferSelect;
export type InsertBotConnection = z.infer<typeof insertBotConnectionSchema>;
