import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { VideoUpload } from '@/components/VideoUpload';
import { EnhancementControls } from '@/components/EnhancementControls';
import { ProcessingQueue } from '@/components/ProcessingQueue';
import { PreviewPlayer } from '@/components/PreviewPlayer';
import { SystemStatus } from '@/components/SystemStatus';
import { SimpleVideoEnhancer } from '@/components/SimpleVideoEnhancer';
import { EmotionalLooper } from '@/components/EmotionalLooper';
import { NetflixStreamEnhancer } from '@/components/NetflixStreamEnhancer';
import { UnifiedProcessingPipeline } from '@/components/UnifiedProcessingPipeline';
import { Play, Square, Settings, Zap, Shield, Film, Palette, History } from 'lucide-react';

const Index = () => {
  const [isSystemActive, setIsSystemActive] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<File | null>(null);
  const [videoElement, setVideoElement] = useState<HTMLVideoElement | null>(null);
  const [enhancedVideoUrl, setEnhancedVideoUrl] = useState<string>('');
  const [showEnhanced, setShowEnhanced] = useState(false);

  const toggleSystem = () => {
    setIsSystemActive(!isSystemActive);
    if (!isSystemActive) {
      setIsProcessing(false);
      setSelectedVideo(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-bg">
      {/* Header */}
      <header className="border-b border-primary/20 bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="h-8 w-8 bg-gradient-primary rounded-lg flex items-center justify-center">
                <Film className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                  FilmEnhance Studio
                </h1>
                <p className="text-sm text-muted-foreground">
                  AI-Powered Video Enhancement & Colorization Platform
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Badge variant="secondary" className="flex items-center gap-1">
                <History className="h-3 w-3" />
                Film Restoration
              </Badge>
              <Button
                onClick={toggleSystem}
                variant={isSystemActive ? "destructive" : "neon"}
                size="lg"
              >
                {isSystemActive ? (
                  <>
                    <Square className="mr-2 h-4 w-4" />
                    Stop System
                  </>
                ) : (
                  <>
                    <Play className="mr-2 h-4 w-4" />
                    Start System
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Processing Area */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-card/50 backdrop-blur border-primary/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Film className="h-5 w-5 text-primary" />
                  Video Upload
                  {selectedVideo && (
                    <Badge variant="secondary" className="animate-pulse">
                      Ready
                    </Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <VideoUpload
                  onVideoSelect={setSelectedVideo}
                  selectedVideo={selectedVideo}
                />
              </CardContent>
            </Card>

            {selectedVideo && (
              <Tabs defaultValue="pipeline" className="w-full">
                <TabsList className="grid w-full grid-cols-7">
                  <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
                  <TabsTrigger value="netflix">Netflix</TabsTrigger>
                  <TabsTrigger value="streaming">Live Stream</TabsTrigger>
                  <TabsTrigger value="emotional">Emotional</TabsTrigger>
                  <TabsTrigger value="enhancement">Enhancement</TabsTrigger>
                  <TabsTrigger value="preview">Preview</TabsTrigger>
                  <TabsTrigger value="queue">Queue</TabsTrigger>
                </TabsList>
                
                <TabsContent value="pipeline" className="mt-6">
                  <UnifiedProcessingPipeline />
                </TabsContent>
                
                <TabsContent value="netflix" className="mt-6">
                  <NetflixStreamEnhancer />
                </TabsContent>
                
                <TabsContent value="streaming" className="mt-6">
                  <SimpleVideoEnhancer 
                    isSystemActive={isSystemActive} 
                    selectedVideo={selectedVideo}
                  />
                </TabsContent>
                
                <TabsContent value="emotional" className="mt-6">
                  <EmotionalLooper 
                    videoElement={videoElement}
                    isActive={isSystemActive}
                    onLoopCreated={(pattern) => {
                      console.log('Emotional loop pattern created:', pattern);
                    }}
                  />
                </TabsContent>
                
                <TabsContent value="enhancement" className="mt-6">
                  <EnhancementControls
                    isSystemActive={isSystemActive}
                    selectedVideo={selectedVideo}
                    onStartProcessing={() => {
                      setIsProcessing(true);
                      // Simulate enhancement completion
                      setTimeout(() => {
                        setEnhancedVideoUrl('data:video/mp4;base64,simulated-enhanced-video');
                        setIsProcessing(false);
                      }, 3000);
                    }}
                  />
                </TabsContent>
                
                <TabsContent value="preview" className="mt-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold">Video Preview</h3>
                      {enhancedVideoUrl && (
                        <div className="flex items-center gap-2">
                          <Button
                            onClick={() => setShowEnhanced(!showEnhanced)}
                            variant={showEnhanced ? "default" : "outline"}
                            size="sm"
                          >
                            {showEnhanced ? 'Show Original' : 'Show Enhanced'}
                          </Button>
                        </div>
                      )}
                    </div>
                    <PreviewPlayer 
                      selectedVideo={selectedVideo} 
                      isEnhanced={showEnhanced}
                      enhancedVideoUrl={enhancedVideoUrl}
                      onVideoElementReady={setVideoElement}
                    />
                  </div>
                </TabsContent>
                
                <TabsContent value="queue" className="mt-6">
                  <ProcessingQueue />
                </TabsContent>
              </Tabs>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <SystemStatus />
            
            <Card className="bg-card/50 backdrop-blur border-primary/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5 text-primary" />
                  Enhancement Tools
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  variant="cyber" 
                  className="w-full justify-start"
                  disabled={!selectedVideo}
                >
                  <Palette className="mr-2 h-4 w-4" />
                  Auto Colorize
                </Button>
                <Button 
                  variant="cyber" 
                  className="w-full justify-start"
                  disabled={!selectedVideo}
                >
                  <Zap className="mr-2 h-4 w-4" />
                  Upscale Quality
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                >
                  <Settings className="mr-2 h-4 w-4" />
                  Export Results
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-card/50 backdrop-blur border-primary/20">
              <CardContent className="pt-6">
                <div className="text-center space-y-3">
                  <div className="text-sm text-muted-foreground">
                    🎬 Film Restoration AI Active
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Preserving cinematic history through AI enhancement.
                    Transform old films into vibrant color masterpieces.
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
