import { type User, type InsertUser, type BotSession, type InsertBotSession, type BotConnection, type InsertBotConnection } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  createBotSession(session: InsertBotSession): Promise<BotSession>;
  getBotSession(id: string): Promise<BotSession | undefined>;
  updateBotSession(id: string, updates: Partial<BotSession>): Promise<BotSession | undefined>;
  getActiveBotSessions(): Promise<BotSession[]>;
  
  createBotConnection(connection: InsertBotConnection): Promise<BotConnection>;
  getBotConnectionsBySession(sessionId: string): Promise<BotConnection[]>;
  updateBotConnection(id: string, updates: Partial<BotConnection>): Promise<BotConnection | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private botSessions: Map<string, BotSession>;
  private botConnections: Map<string, BotConnection>;

  constructor() {
    this.users = new Map();
    this.botSessions = new Map();
    this.botConnections = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createBotSession(insertSession: InsertBotSession): Promise<BotSession> {
    const id = randomUUID();
    const now = new Date();
    const session: BotSession = { 
      ...insertSession, 
      id,
      connectedBots: 0,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };
    this.botSessions.set(id, session);
    return session;
  }

  async getBotSession(id: string): Promise<BotSession | undefined> {
    return this.botSessions.get(id);
  }

  async updateBotSession(id: string, updates: Partial<BotSession>): Promise<BotSession | undefined> {
    const session = this.botSessions.get(id);
    if (!session) return undefined;
    
    const updatedSession = { ...session, ...updates, updatedAt: new Date() };
    this.botSessions.set(id, updatedSession);
    return updatedSession;
  }

  async getActiveBotSessions(): Promise<BotSession[]> {
    return Array.from(this.botSessions.values()).filter(session => session.isActive);
  }

  async createBotConnection(insertConnection: InsertBotConnection): Promise<BotConnection> {
    const id = randomUUID();
    const now = new Date();
    const connection: BotConnection = {
      ...insertConnection,
      id,
      createdAt: now,
      updatedAt: now,
    };
    this.botConnections.set(id, connection);
    return connection;
  }

  async getBotConnectionsBySession(sessionId: string): Promise<BotConnection[]> {
    return Array.from(this.botConnections.values()).filter(
      connection => connection.sessionId === sessionId
    );
  }

  async updateBotConnection(id: string, updates: Partial<BotConnection>): Promise<BotConnection | undefined> {
    const connection = this.botConnections.get(id);
    if (!connection) return undefined;
    
    const updatedConnection = { ...connection, ...updates, updatedAt: new Date() };
    this.botConnections.set(id, updatedConnection);
    return updatedConnection;
  }
}

export const storage = new MemStorage();
