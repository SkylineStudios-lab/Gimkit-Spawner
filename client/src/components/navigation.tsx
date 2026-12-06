import { Link, useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Bot, Map, GitPullRequest } from 'lucide-react';

export function Navigation() {
  const [location] = useLocation();

  return (
    <nav className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center">
              <GitPullRequest className="text-primary-foreground text-lg" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Gimkit Tools</h1>
              <p className="text-xs text-muted-foreground">Bot Spawner & Map Editor</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Link href="/">
              <Button
                variant={location === '/' ? 'default' : 'ghost'}
                data-testid="nav-bot-spawner"
                className="flex items-center gap-2"
              >
                <Bot className="h-4 w-4" />
                Bot Spawner
              </Button>
            </Link>
            
            <Link href="/map-editor">
              <Button
                variant={location === '/map-editor' ? 'default' : 'ghost'}
                data-testid="nav-map-editor"
                className="flex items-center gap-2"
              >
                <Map className="h-4 w-4" />
                Map Editor
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
