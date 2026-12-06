import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { AlertTriangle, Gamepad2, Hash, Bot, TrendingUp } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const formSchema = z.object({
  gameId: z.string().min(1, "Game ID is required"),
  botName: z.string().min(1, "Bot name is required"),
  totalBots: z.number().min(1, "Must spawn at least 1 bot"),
});

type FormData = z.infer<typeof formSchema>;

interface BotFormProps {
  onSessionCreated: (sessionId: string) => void;
  isSpawning: boolean;
}

export function BotForm({ onSessionCreated, isSpawning }: BotFormProps) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      gameId: "",
      botName: "",
      totalBots: 25,
    },
  });

  const createSessionMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const response = await apiRequest("POST", "/api/sessions", data);
      return response.json();
    },
    onSuccess: (session) => {
      onSessionCreated(session.id);
      toast({
        title: "Bot spawning started!",
        description: `Spawning ${session.totalBots} bots with zero wait time.`,
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (data: FormData) => {
    if (isSpawning) return;
    
    setIsSubmitting(true);
    try {
      await createSessionMutation.mutateAsync(data);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="bg-card border-border shadow-lg">
      <CardHeader>
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary/20 rounded-lg flex items-center justify-center">
            <Gamepad2 className="h-4 w-4 text-primary" />
          </div>
          <h2 className="text-lg font-semibold text-card-foreground">Spawn Bots</h2>
        </div>
      </CardHeader>
      
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Game ID Input */}
          <div>
            <Label htmlFor="gameId" className="flex items-center text-sm font-medium text-card-foreground mb-2">
              <Hash className="h-4 w-4 text-muted-foreground mr-2" />
              Game ID
            </Label>
            <Input
              {...form.register("gameId")}
              id="gameId"
              data-testid="input-game-id"
              placeholder="Enter Gimkit game ID..."
              className="w-full px-4 py-3 bg-input border-border text-foreground placeholder-muted-foreground"
            />
            <div className="text-xs text-muted-foreground mt-1">
              Find this in your Gimkit game URL
            </div>
            {form.formState.errors.gameId && (
              <p className="text-xs text-destructive mt-1">
                {form.formState.errors.gameId.message}
              </p>
            )}
          </div>

          {/* Bot Name Input */}
          <div>
            <Label htmlFor="botName" className="flex items-center text-sm font-medium text-card-foreground mb-2">
              <Bot className="h-4 w-4 text-muted-foreground mr-2" />
              Bot Name
            </Label>
            <Input
              {...form.register("botName")}
              id="botName"
              data-testid="input-bot-name"
              placeholder="Bot name (e.g., FloodBot)"
              className="w-full px-4 py-3 bg-input border-border text-foreground placeholder-muted-foreground"
            />
            <div className="text-xs text-muted-foreground mt-1">
              All bots will have this name with numbers
            </div>
            {form.formState.errors.botName && (
              <p className="text-xs text-destructive mt-1">
                {form.formState.errors.botName.message}
              </p>
            )}
          </div>

          {/* Bot Amount Input */}
          <div>
            <Label htmlFor="totalBots" className="flex items-center text-sm font-medium text-card-foreground mb-2">
              <TrendingUp className="h-4 w-4 text-muted-foreground mr-2" />
              Number of Bots
            </Label>
            <Input
              {...form.register("totalBots", { valueAsNumber: true })}
              id="totalBots"
              data-testid="input-bot-amount"
              type="number"
              min="1"
              max="10000"
              placeholder="25"
              className="w-full px-4 py-3 bg-input border-border text-foreground placeholder-muted-foreground"
            />
            <div className="text-xs text-muted-foreground mt-1">
              No limit - spawn as many bots as needed
            </div>
            {form.formState.errors.totalBots && (
              <p className="text-xs text-destructive mt-1">
                {form.formState.errors.totalBots.message}
              </p>
            )}
          </div>

          {/* Connect Button */}
          <Button 
            type="submit"
            data-testid="button-connect-bots"
            disabled={isSubmitting || isSpawning}
            className="w-full bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-primary-foreground font-semibold py-4 px-6 transition-all duration-200 transform hover:scale-[1.02] glow-effect"
          >
            {isSubmitting || isSpawning ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-primary-foreground border-t-transparent mr-2" />
                Spawning Bots...
              </>
            ) : (
              <>
                <Bot className="h-4 w-4 mr-2" />
                Connect Bots
              </>
            )}
          </Button>

          {/* Warning Notice */}
          <div className="bg-accent/10 border border-accent/30 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="h-4 w-4 text-accent mt-1 flex-shrink-0" />
              <div className="text-sm">
                <p className="font-medium text-accent-foreground mb-1">Important Notice</p>
                <p className="text-muted-foreground">
                  Use this tool responsibly. Excessive bot spawning may impact game performance and violate Gimkit's terms of service.
                </p>
              </div>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
