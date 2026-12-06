import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Gauge, Users, Clock } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

interface StatsData {
  activeBots: number;
  totalSessions: number;
  totalActiveBots: number;
}

interface StatsSectionProps {
  sessionStartTime: Date | null;
  avgSpeed: number;
  activeBots: number;
}

export function StatsSection({ sessionStartTime, avgSpeed, activeBots }: StatsSectionProps) {
  const [sessionTime, setSessionTime] = useState("0:00");

  const { data: stats } = useQuery<StatsData>({
    queryKey: ['/api/stats'],
    refetchInterval: 1000,
  });

  // Update session time every second
  useEffect(() => {
    if (!sessionStartTime) {
      setSessionTime("0:00");
      return;
    }

    const interval = setInterval(() => {
      const now = new Date();
      const diff = Math.floor((now.getTime() - sessionStartTime.getTime()) / 1000);
      const minutes = Math.floor(diff / 60);
      const seconds = diff % 60;
      setSessionTime(`${minutes}:${seconds.toString().padStart(2, '0')}`);
    }, 1000);

    return () => clearInterval(interval);
  }, [sessionStartTime]);

  return (
    <div className="grid md:grid-cols-3 gap-6 mt-8">
      {/* Average Speed */}
      <Card className="bg-card border-border">
        <CardContent className="p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
              <Gauge className="h-5 w-5 text-primary" />
            </div>
            <div>
              <div className="text-2xl font-bold text-card-foreground" data-testid="stat-avg-speed">
                {avgSpeed.toFixed(1)}
              </div>
              <div className="text-sm text-muted-foreground">Avg Speed (bots/sec)</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Active Bots */}
      <Card className="bg-card border-border">
        <CardContent className="p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 bg-secondary/20 rounded-lg flex items-center justify-center">
              <Users className="h-5 w-5 text-secondary" />
            </div>
            <div>
              <div className="text-2xl font-bold text-card-foreground" data-testid="stat-active-bots">
                {stats?.activeBots || activeBots}
              </div>
              <div className="text-sm text-muted-foreground">Active Bots</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Session Time */}
      <Card className="bg-card border-border">
        <CardContent className="p-6">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center">
              <Clock className="h-5 w-5 text-accent" />
            </div>
            <div>
              <div className="text-2xl font-bold text-card-foreground" data-testid="stat-uptime">
                {sessionTime}
              </div>
              <div className="text-sm text-muted-foreground">Session Time</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
