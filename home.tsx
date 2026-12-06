import { useEffect, useState } from "react";
import { BotForm } from "@/components/bot-form";
import { StatusPanel } from "@/components/status-panel";
import { StatsSection } from "@/components/stats-section";
import { useWebSocket } from "@/hooks/use-websocket";
import { Navigation } from "@/components/navigation";
import { Bot, Github, HelpCircle } from "lucide-react";

interface BotConnection {
  name: string;
  status: 'connecting' | 'connected' | 'error' | 'disconnected';
  timestamp: string;
}

export default function Home() {
  const { isConnected, lastMessage } = useWebSocket();
  const [totalBotsSpawned, setTotalBotsSpawned] = useState(0);
  const [connectedBots, setConnectedBots] = useState(0);
  const [totalBots, setTotalBots] = useState(0);
  const [recentConnections, setRecentConnections] = useState<BotConnection[]>([]);
  const [isSpawning, setIsSpawning] = useState(false);
  const [sessionStartTime, setSessionStartTime] = useState<Date | null>(null);
  const [connectionSpeeds, setConnectionSpeeds] = useState<number[]>([]);

  // Handle WebSocket messages
  useEffect(() => {
    if (!lastMessage) return;

    switch (lastMessage.type) {
      case 'botConnectionEvent':
        const event = lastMessage.data;
        const timestamp = new Date().toLocaleTimeString();
        
        if (event.status === 'connected') {
          setConnectedBots(prev => prev + 1);
          setTotalBotsSpawned(prev => prev + 1);
          
          // Calculate speed
          const now = Date.now();
          setConnectionSpeeds(prev => {
            const newSpeeds = [...prev, now];
            // Keep only last 10 connections for speed calculation
            return newSpeeds.slice(-10);
          });
        }

        // Add to recent connections
        setRecentConnections(prev => {
          const newConnection: BotConnection = {
            name: event.botName,
            status: event.status,
            timestamp: event.status === 'connecting' ? 'Connecting...' : timestamp,
          };
          
          // Keep only last 20 connections
          return [newConnection, ...prev].slice(0, 20);
        });
        break;

      case 'allBotsStopped':
        setIsSpawning(false);
        setConnectedBots(0);
        setTotalBots(0);
        break;

      case 'error':
        console.error('WebSocket error:', lastMessage.message);
        break;
    }
  }, [lastMessage]);

  const handleSessionCreated = (sessionId: string) => {
    setIsSpawning(true);
    setSessionStartTime(new Date());
    setConnectedBots(0);
    setRecentConnections([]);
    setConnectionSpeeds([]);
  };

  const handleStopAll = () => {
    setIsSpawning(false);
    setConnectedBots(0);
    setTotalBots(0);
    setSessionStartTime(null);
  };

  const handleClear = () => {
    setRecentConnections([]);
    setConnectionSpeeds([]);
  };

  // Calculate average speed
  const avgSpeed = connectionSpeeds.length > 1 
    ? connectionSpeeds.length / ((connectionSpeeds[connectionSpeeds.length - 1] - connectionSpeeds[0]) / 1000)
    : 0;

  return (
    <div className="min-h-screen bg-background text-foreground grid-background">
      {/* Navigation */}
      <Navigation />

      {/* Stats Header */}
      <div className="bg-card/30 border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                <Bot className="text-white text-sm" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-foreground">Bot Spawner</h2>
                <p className="text-xs text-muted-foreground">Real-time Gimkit bot deployment</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-sm font-medium text-foreground" data-testid="total-bots-spawned">
                  {totalBotsSpawned}
                </div>
                <div className="text-xs text-muted-foreground">Total Bots Spawned</div>
              </div>
              <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-primary animate-pulse' : 'bg-muted'}`} />
            </div>
          </div>
        </div>
      </div>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Main Form */}
        <div className="grid lg:grid-cols-2 gap-8">
          <BotForm 
            onSessionCreated={handleSessionCreated}
            isSpawning={isSpawning}
          />
          
          <StatusPanel
            isConnected={isConnected}
            connectedBots={connectedBots}
            totalBots={totalBots}
            recentConnections={recentConnections}
            onStopAll={handleStopAll}
            onClear={handleClear}
          />
        </div>

        {/* Stats Section */}
        <StatsSection
          sessionStartTime={sessionStartTime}
          avgSpeed={avgSpeed}
          activeBots={connectedBots}
        />
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card/30 backdrop-blur-sm mt-16">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="text-center md:text-left">
              <p className="text-sm text-muted-foreground">
                Gimkit Flooder v1.0 - Educational purposes only
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <button className="text-muted-foreground hover:text-foreground transition-colors">
                <Github className="h-4 w-4" />
              </button>
              <button className="text-muted-foreground hover:text-foreground transition-colors">
                <HelpCircle className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
