import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { botSpawner } from "./services/gimkit-bot";
import { gimkitCreativeService } from "./services/gimkit-creative";
import { insertBotSessionSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  
  // WebSocket server for real-time updates
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  // Store active WebSocket connections
  const clients = new Set<WebSocket>();
  
  wss.on('connection', (ws) => {
    clients.add(ws);
    
    ws.on('close', () => {
      clients.delete(ws);
    });
    
    // Send initial connection confirmation
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({
        type: 'connected',
        message: 'WebSocket connection established'
      }));
    }
  });

  // Broadcast function to all connected clients
  function broadcast(data: any) {
    const message = JSON.stringify(data);
    clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  }

  // Bot spawner event listeners
  botSpawner.on('botConnectionEvent', async (event) => {
    broadcast({
      type: 'botConnectionEvent',
      data: event
    });
  });

  botSpawner.on('allBotsStopped', () => {
    broadcast({
      type: 'allBotsStopped'
    });
  });

  // API Routes
  app.post('/api/sessions', async (req, res) => {
    try {
      const validatedData = insertBotSessionSchema.parse(req.body);
      const session = await storage.createBotSession(validatedData);
      
      // Start bot spawning immediately
      botSpawner.spawnBots({
        gameId: validatedData.gameId,
        botName: validatedData.botName,
        totalBots: validatedData.totalBots
      }).catch(error => {
        console.error('Bot spawning error:', error);
        broadcast({
          type: 'error',
          message: error.message
        });
      });
      
      res.json(session);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: 'Validation error', errors: error.errors });
      } else {
        res.status(500).json({ message: 'Internal server error' });
      }
    }
  });

  app.get('/api/sessions', async (req, res) => {
    try {
      const sessions = await storage.getActiveBotSessions();
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get('/api/sessions/:id', async (req, res) => {
    try {
      const session = await storage.getBotSession(req.params.id);
      if (!session) {
        return res.status(404).json({ message: 'Session not found' });
      }
      res.json(session);
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.post('/api/stop-all-bots', async (req, res) => {
    try {
      botSpawner.stopAllBots();
      
      // Update all active sessions to inactive
      const activeSessions = await storage.getActiveBotSessions();
      await Promise.all(
        activeSessions.map(session => 
          storage.updateBotSession(session.id, { isActive: false })
        )
      );
      
      res.json({ message: 'All bots stopped' });
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  app.get('/api/stats', async (req, res) => {
    try {
      const activeSessions = await storage.getActiveBotSessions();
      const totalActiveBots = activeSessions.reduce((sum, session) => sum + session.connectedBots, 0);
      
      res.json({
        activeBots: botSpawner.getActiveBotCount(),
        totalSessions: activeSessions.length,
        totalActiveBots
      });
    } catch (error) {
      res.status(500).json({ message: 'Internal server error' });
    }
  });

  // Gimkit Creative API Routes
  app.post('/api/creative/parse-showcase-link', async (req, res) => {
    try {
      const { showcaseUrl } = req.body;
      
      if (!showcaseUrl || typeof showcaseUrl !== 'string') {
        return res.status(400).json({ message: 'Showcase URL is required' });
      }

      if (!gimkitCreativeService.isValidShowcaseUrl(showcaseUrl)) {
        return res.status(400).json({ message: 'Invalid Gimkit Creative showcase URL' });
      }

      const mapId = gimkitCreativeService.parseShowcaseLink(showcaseUrl);
      res.json({ mapId });
    } catch (error) {
      res.status(400).json({ message: (error as Error).message });
    }
  });

  app.get('/api/creative/map-info/:mapId', async (req, res) => {
    try {
      const { mapId } = req.params;
      const mapInfo = await gimkitCreativeService.getMapInfo(decodeURIComponent(mapId));
      res.json(mapInfo);
    } catch (error) {
      res.status(500).json({ message: (error as Error).message });
    }
  });

  app.post('/api/creative/update-play-count', async (req, res) => {
    try {
      const { mapId, playCount } = req.body;

      if (!mapId || typeof mapId !== 'string') {
        return res.status(400).json({ message: 'Map ID is required' });
      }

      if (typeof playCount !== 'number' || playCount < 0) {
        return res.status(400).json({ message: 'Valid play count is required (must be >= 0)' });
      }

      const result = await gimkitCreativeService.updatePlayCount(mapId, playCount);
      
      if (result.success) {
        res.json({ message: result.message, playCount });
      } else {
        res.status(500).json({ message: result.message });
      }
    } catch (error) {
      res.status(500).json({ message: (error as Error).message });
    }
  });

  return httpServer;
}
