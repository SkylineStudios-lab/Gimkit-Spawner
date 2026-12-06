import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { BarChart3, Fan, StopCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface BotConnection {
  name: string;
  status: 'connecting' | 'connected' | 'error' | 'disconnected';
  timestamp: string;
}

interface StatusPanelProps {
  isConnected: boolean;
  connectedBots: number;
  totalBots: number;
  recentConnections: BotConnection[];
  onStopAll: () => void;
  onClear: () => void;
}

export function StatusPanel({ 
  isConnected, 
  connectedBots, 
  totalBots, 
  recentConnections,
  onStopAll,
  onClear 
}: StatusPanelProps) {
  const { toast } = useToast();
  const [connectionSpeed, setConnectionSpeed] = useState(0);
  const [lastConnectedCount, setLastConnectedCount] = useState(0);
  const [speedInterval, setSpeedInterval] = useState<NodeJS.Timeout | null>(null);

  const progress = totalBots > 0 ? (connectedBots / totalBots) * 100 : 0;

  // Calculate connection speed
  useEffect(() => {
    if (speedInterval) {
      clearInterval(speedInterval);
    }

    const interval = setInterval(() => {
      const botsConnectedInLastSecond = connectedBots - lastConnectedCount;
      setConnectionSpeed(botsConnectedInLastSecond);
      setLastConnectedCount(connectedBots);
    }, 1000);

    setSpeedInterval(interval);

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [connectedBots]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected': return 'bg-primary';
      case 'connecting': return 'bg-yellow-500 animate-pulse';
      case 'error': return 'bg-destructive';
      default: return 'bg-muted';
    }
  };

  const getStatusText = () => {
    if (!isConnected) return 'Disconnected';
    if (totalBots === 0) return 'Ready';
    if (connectedBots < totalBots) return 'Spawning...';
    return 'Complete';
  };

  const handleStopAll = async () => {
    try {
      await apiRequest("POST", "/api/stop-all-bots");
      onStopAll();
      toast({
        title: "All bots stopped",
        description: "Bot spawning has been terminated.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to stop bots",
        variant: "destructive",
      });
    }
  };

  return (
    <Card className="bg-card border-border shadow-lg">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-secondary/20 rounded-lg flex items-center justify-center">
              <BarChart3 className="h-4 w-4 text-secondary" />
            </div>
            <h2 className="text-lg font-semibold text-card-foreground">Live Status</h2>
          </div>
          <div className="flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-primary animate-pulse' : 'bg-muted'}`} />
            <span className="text-sm text-muted-foreground" data-testid="status-text">
              {getStatusText()}
            </span>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        {/* Connection Progress */}
        <div className="space-y-4 mb-6">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-card-foreground">Bots Connected</span>
              <span className="text-primary font-mono" data-testid="progress-connected">
                {connectedBots}
              </span> / 
              <span className="text-muted-foreground font-mono" data-testid="progress-total">
                {totalBots}
              </span>
            </div>
            <Progress value={progress} className="w-full h-3" data-testid="progress-bar" />
          </div>

          {/* Speed Indicator */}
          <div className="flex justify-between text-sm">
            <span className="text-card-foreground">Connection Speed</span>
            <span className="text-secondary font-mono" data-testid="speed-current">
              {connectionSpeed} bots/sec
            </span>
          </div>
        </div>

        {/* Recent Bot Connections */}
        <div>
          <h3 className="text-sm font-medium text-card-foreground mb-3">Recent Connections</h3>
          <div className="space-y-2 max-h-64 overflow-y-auto" data-testid="recent-connections">
            {recentConnections.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p className="text-sm">No bot connections yet</p>
                <p className="text-xs mt-1">Start spawning bots to see activity</p>
              </div>
            ) : (
              recentConnections.map((connection, index) => (
                <div 
                  key={`${connection.name}-${index}`}
                  className="flex items-center justify-between bg-muted/30 rounded-lg p-3"
                  data-testid={`connection-${connection.name}`}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-2 h-2 rounded-full ${getStatusColor(connection.status)}`} />
                    <span className="text-sm font-medium text-card-foreground">
                      {connection.name}
                    </span>
                    <Badge variant={connection.status === 'connected' ? 'default' : connection.status === 'error' ? 'destructive' : 'secondary'}>
                      {connection.status}
                    </Badge>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {connection.timestamp}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex space-x-3 mt-6">
          <Button 
            onClick={handleStopAll}
            data-testid="button-stop-all"
            variant="destructive"
            className="flex-1"
          >
            <StopCircle className="h-4 w-4 mr-2" />
            Stop All
          </Button>
          <Button 
            onClick={onClear}
            data-testid="button-clear"
            variant="secondary"
            className="flex-1"
          >
            <Fan className="h-4 w-4 mr-2" />
            Clear
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
