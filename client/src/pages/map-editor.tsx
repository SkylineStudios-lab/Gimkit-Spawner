import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Navigation } from '@/components/navigation';
import { Loader2, MapPin, Users, Link as LinkIcon, Edit3 } from 'lucide-react';

interface MapInfo {
  mapId: string;
  title: string;
  author: string;
  description?: string;
  playCount: number;
  showcaseUrl: string;
  lastUpdated: string;
}

export default function MapEditor() {
  const [showcaseUrl, setShowcaseUrl] = useState('');
  const [newPlayCount, setNewPlayCount] = useState('');
  const [currentMapId, setCurrentMapId] = useState<string | null>(null);
  const { toast } = useToast();

  // Query to fetch map information
  const { data: mapInfo, isLoading: isLoadingMap, error: mapError } = useQuery<MapInfo>({
    queryKey: ['/api/creative/map-info', currentMapId],
    enabled: !!currentMapId,
  });

  // Mutation to update play count
  const updatePlayCountMutation = useMutation({
    mutationFn: async ({ mapId, playCount }: { mapId: string; playCount: number }) => {
      const response = await apiRequest('POST', '/api/creative/update-play-count', { mapId, playCount });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success!",
        description: "Play count updated successfully in Gimkit!"
      });
      queryClient.invalidateQueries({ queryKey: ['/api/creative/map-info', currentMapId] });
      setNewPlayCount('');
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update play count",
        variant: "destructive"
      });
    }
  });

  const handleLoadMap = async () => {
    if (!showcaseUrl.trim()) {
      toast({
        title: "Error",
        description: "Please enter a showcase URL",
        variant: "destructive"
      });
      return;
    }

    try {
      // Extract map ID from showcase URL
      const response = await apiRequest('POST', '/api/creative/parse-showcase-link', { showcaseUrl });
      const result = await response.json();
      const { mapId } = result;
      setCurrentMapId(mapId);
      setNewPlayCount('');
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to load map information",
        variant: "destructive"
      });
    }
  };

  const handleUpdatePlayCount = () => {
    if (!currentMapId) return;
    
    const playCount = parseInt(newPlayCount);
    if (isNaN(playCount) || playCount < 0) {
      toast({
        title: "Error",
        description: "Please enter a valid play count (number >= 0)",
        variant: "destructive"
      });
      return;
    }

    updatePlayCountMutation.mutate({ mapId: currentMapId, playCount });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <Navigation />

      <div className="container mx-auto p-6 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-center mb-2">Gimkit Creative Map Editor</h1>
          <p className="text-muted-foreground text-center">
            Load any Gimkit Creative map and edit its play count in real-time
          </p>
        </div>

      {/* URL Input Section */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <LinkIcon className="h-5 w-5" />
            Load Map from Showcase Link
          </CardTitle>
          <CardDescription>
            Enter a Gimkit Creative showcase link to load map information and edit play count
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="showcase-url">Showcase URL</Label>
            <Input
              id="showcase-url"
              data-testid="input-showcase-url"
              placeholder="https://www.gimkit.com/creative/showcase/..."
              value={showcaseUrl}
              onChange={(e) => setShowcaseUrl(e.target.value)}
              className="font-mono text-sm"
            />
          </div>
          <Button 
            onClick={handleLoadMap} 
            disabled={!showcaseUrl.trim()}
            data-testid="button-load-map"
            className="w-full"
          >
            <MapPin className="mr-2 h-4 w-4" />
            Load Map Information
          </Button>
        </CardContent>
      </Card>

      {/* Map Information Display */}
      {isLoadingMap && (
        <Card>
          <CardContent className="flex items-center justify-center p-8">
            <Loader2 className="h-6 w-6 animate-spin mr-2" />
            <span>Loading map information...</span>
          </CardContent>
        </Card>
      )}

      {mapError && (
        <Card className="border-destructive">
          <CardContent className="p-6">
            <div className="text-destructive" data-testid="text-map-error">
              Error loading map: {(mapError as any).message}
            </div>
          </CardContent>
        </Card>
      )}

      {mapInfo && (
        <div className="space-y-6">
          {/* Map Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Map Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Title</Label>
                  <div className="text-lg font-semibold" data-testid="text-map-title">
                    {mapInfo.title}
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Author</Label>
                  <div className="text-lg" data-testid="text-map-author">
                    {mapInfo.author}
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Map ID</Label>
                  <div className="font-mono text-sm bg-muted p-2 rounded" data-testid="text-map-id">
                    {mapInfo.mapId}
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Last Updated</Label>
                  <div className="text-sm" data-testid="text-last-updated">
                    {new Date(mapInfo.lastUpdated).toLocaleString()}
                  </div>
                </div>
              </div>
              
              {mapInfo.description && (
                <div>
                  <Label className="text-sm font-medium text-muted-foreground">Description</Label>
                  <div className="text-sm mt-1" data-testid="text-map-description">
                    {mapInfo.description}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Play Count Editor */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Edit3 className="h-5 w-5" />
                Edit Play Count
              </CardTitle>
              <CardDescription>
                Modify the play count for this map. Changes will be applied directly to Gimkit's servers.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-blue-500" />
                  <span className="font-medium">Current Play Count:</span>
                </div>
                <Badge variant="secondary" className="text-lg px-3 py-1" data-testid="badge-current-plays">
                  {mapInfo.playCount.toLocaleString()} plays
                </Badge>
              </div>

              <div className="flex gap-3">
                <div className="flex-1">
                  <Label htmlFor="new-play-count">New Play Count</Label>
                  <Input
                    id="new-play-count"
                    data-testid="input-new-play-count"
                    type="number"
                    placeholder="Enter new play count..."
                    value={newPlayCount}
                    onChange={(e) => setNewPlayCount(e.target.value)}
                    min="0"
                  />
                </div>
                <div className="flex items-end">
                  <Button
                    onClick={handleUpdatePlayCount}
                    disabled={!newPlayCount.trim() || updatePlayCountMutation.isPending}
                    data-testid="button-update-play-count"
                  >
                    {updatePlayCountMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Updating...
                      </>
                    ) : (
                      <>
                        <Edit3 className="mr-2 h-4 w-4" />
                        Update Count
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {newPlayCount && !isNaN(parseInt(newPlayCount)) && (
                <div className="text-sm text-muted-foreground">
                  Preview: The play count will change from {mapInfo.playCount.toLocaleString()} to {parseInt(newPlayCount).toLocaleString()} plays
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
      </div>
    </div>
  );
}
