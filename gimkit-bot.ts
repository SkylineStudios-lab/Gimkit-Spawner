import axios from 'axios';
import { EventEmitter } from 'events';
import fetch from 'node-fetch';
import { parse } from 'node-html-parser';
// @ts-ignore
import StegCloak from 'stegcloak';
import WebSocket from 'ws';

export interface BotSpawnOptions {
  gameId: string;
  botName: string;
  totalBots: number;
}

export interface BotConnectionEvent {
  botName: string;
  status: 'connecting' | 'connected' | 'error' | 'disconnected';
  error?: string;
}

export class GimkitBotSpawner extends EventEmitter {
  private activeBots: Map<string, any> = new Map();
  private isSpawning = false;

  async spawnBots(options: BotSpawnOptions): Promise<void> {
    if (this.isSpawning) {
      throw new Error('Bot spawning already in progress');
    }

    this.isSpawning = true;
    const { gameId, botName, totalBots } = options;

    try {
      // Spawn bots concurrently with zero wait time
      const spawnPromises = Array.from({ length: totalBots }, (_, index) => {
        const currentBotName = `${botName}_${String(index + 1).padStart(3, '0')}`;
        return this.spawnSingleBot(gameId, currentBotName);
      });

      // Start spawning all bots immediately
      spawnPromises.forEach((promise, index) => {
        promise.catch(error => {
          const currentBotName = `${botName}_${String(index + 1).padStart(3, '0')}`;
          this.emit('botConnectionEvent', {
            botName: currentBotName,
            status: 'error',
            error: error.message
          } as BotConnectionEvent);
        });
      });

      // Wait for all bots to finish (either success or failure)
      await Promise.allSettled(spawnPromises);
    } finally {
      this.isSpawning = false;
    }
  }

  private async spawnSingleBot(gameId: string, botName: string): Promise<void> {
    this.emit('botConnectionEvent', {
      botName,
      status: 'connecting'
    } as BotConnectionEvent);

    try {
      // Gimkit bot connection logic
      // This would typically involve:
      // 1. Making requests to Gimkit's API endpoints
      // 2. Establishing WebSocket connections
      // 3. Handling authentication and game joining

      // For now, we'll simulate the connection process
      // In a real implementation, this would connect to Gimkit's servers
      await this.connectToGimkit(gameId, botName);

      this.emit('botConnectionEvent', {
        botName,
        status: 'connected'
      } as BotConnectionEvent);

    } catch (error) {
      this.emit('botConnectionEvent', {
        botName,
        status: 'error',
        error: error instanceof Error ? error.message : 'Connection failed'
      } as BotConnectionEvent);
    }
  }

  private async connectToGimkit(gameId: string, botName: string): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log(`Connecting bot ${botName} to game ${gameId}`);
        
        // Add realistic delay (0-15 seconds) before attempting connection
        const connectionDelay = Math.random() * 15000;
        await new Promise(delayResolve => setTimeout(delayResolve, connectionDelay));
        
        // Step 1: Get room information from game code
        let infoRes = await fetch('https://www.gimkit.com/api/matchmaker/find-info-from-code', {
          method: 'POST',
          body: JSON.stringify({ code: gameId }),
          headers: {
            'Content-Type': 'application/json'
          }
        });

        let info: any = await infoRes.json();
        if (info.code === 404) {
          throw new Error('Game not found');
        }

        // Step 2: Load the Gimkit page and extract jid
        let pageRes = await fetch('https://www.gimkit.com/join');
        let page = await pageRes.text();

        const root = parse(page);
        const jidElement = root.querySelector("meta[property='int:jid']");
        if (!jidElement) {
          throw new Error('Could not find jid');
        }
        
        const jid = jidElement.getAttribute("content")?.split("").reverse().join("");
        if (!jid) {
          throw new Error('Could not extract jid');
        }

        // Step 3: Hide jid in clientType using StegCloak
        let clientType = new StegCloak(true, false).hide(jid, "BSKA", "Gimkit Web Client V3.1");

        // Step 4: Join the game
        let joinRes = await fetch("https://www.gimkit.com/api/matchmaker/join", {
          headers: {
            'Content-Type': 'application/json',
            'Origin': 'https://www.gimkit.com',
            'Referer': 'https://www.gimkit.com/join'
          },
          body: JSON.stringify({
            clientType: clientType,
            name: botName,
            roomId: info.roomId
          }),
          method: "POST"
        });

        let join: any = await joinRes.json();

        // Step 5: Establish WebSocket connection
        let wsUrl: string;
        let ws: WebSocket;

        if (join.source === 'original') {
          // Blueboat connection
          wsUrl = `wss${join.serverUrl.substr(5)}/blueboat/?id=&EIO=3&transport=websocket`;
          ws = new WebSocket(wsUrl);
          
          ws.on('open', () => {
            // Send a join packet for blueboat
            ws.send('42["message",{"roomId":"' + join.roomId + '","options":{"intent":"' + join.intentId + '"}}]');
            
            // Send periodic heartbeat
            const heartbeat = setInterval(() => {
              if (ws.readyState === WebSocket.OPEN) {
                ws.send('2');
              }
            }, 25000);

            ws.on('close', () => {
              clearInterval(heartbeat);
              this.activeBots.delete(botName);
            });

            this.activeBots.set(botName, {
              gameId,
              botName,
              connectedAt: new Date(),
              websocket: ws
            });

            console.log(`Bot ${botName} connected via blueboat`);
            resolve();
          });
        } else {
          // Regular connection
          const joinIdUrl = `${join.serverUrl}/matchmake/joinById/${join.roomId}`;
          let roomRes = await fetch(joinIdUrl, {
            headers: {
              'Content-Type': 'application/json'
            },
            method: "POST",
            body: JSON.stringify({
              intentId: join.intentId
            })
          });

          let room: any = await roomRes.json();
          wsUrl = `wss${join.serverUrl.substr(5)}/${room.room.processId}/${room.room.roomId}?sessionId=${room.sessionId}`;
          ws = new WebSocket(wsUrl);

          ws.once('message', (data) => {
            // Check if connection succeeded or failed
            if (data.toString().includes('{"type":"FULL"')) {
              ws.close();
              reject(new Error('Room is full'));
            } else {
              this.activeBots.set(botName, {
                gameId,
                botName,
                connectedAt: new Date(),
                websocket: ws
              });

              ws.on('close', () => {
                this.activeBots.delete(botName);
              });

              console.log(`Bot ${botName} connected successfully`);
              resolve();
            }
          });
        }

        ws.on('error', (error) => {
          console.error(`Bot ${botName} WebSocket error:`, error);
          reject(error);
        });

      } catch (error) {
        console.error(`Failed to connect bot ${botName}:`, error);
        reject(error);
      }
    });
  }

  stopAllBots(): void {
    // Close all WebSocket connections before clearing
    this.activeBots.forEach((bot, botName) => {
      if (bot.websocket && bot.websocket.readyState === 1) {
        bot.websocket.close();
      }
    });
    
    this.activeBots.clear();
    this.isSpawning = false;
    this.emit('allBotsStopped');
  }

  getActiveBotCount(): number {
    return this.activeBots.size;
  }
}

export const botSpawner = new GimkitBotSpawner();
