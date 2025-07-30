import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Play, Pause, Volume2, VolumeX, Maximize, Eye, Download, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

interface PreviewPlayerProps {
  selectedVideo: File;
  isEnhanced?: boolean;
  enhancedVideoUrl?: string;
  onVideoElementReady?: (videoElement: HTMLVideoElement) => void;
}

export const PreviewPlayer = ({ selectedVideo, isEnhanced = false, enhancedVideoUrl, onVideoElementReady }: PreviewPlayerProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string>('');
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (isEnhanced && enhancedVideoUrl) {
      setVideoUrl(enhancedVideoUrl);
    } else if (selectedVideo) {
      if ((selectedVideo as any).url) {
        // For streaming URLs
        setVideoUrl((selectedVideo as any).url);
      } else {
        // For uploaded files
        const url = URL.createObjectURL(selectedVideo);
        setVideoUrl(url);
        
        return () => {
          URL.revokeObjectURL(url);
        };
      }
    }
  }, [selectedVideo, isEnhanced, enhancedVideoUrl]);

  // Notify parent when video element is ready
  useEffect(() => {
    if (videoRef.current && videoUrl) {
      onVideoElementReady?.(videoRef.current);
    }
  }, [videoRef.current, videoUrl, onVideoElementReady]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleVideoClick = () => {
    togglePlay();
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const downloadEnhancedVideo = async () => {
    if (!enhancedVideoUrl) {
      toast.error('No enhanced video available for download');
      return;
    }

    try {
      const response = await fetch(enhancedVideoUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `enhanced_${selectedVideo.name}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success('Enhanced video downloaded successfully');
    } catch (error) {
      toast.error('Failed to download enhanced video');
    }
  };

  return (
    <Card className="bg-card/50 backdrop-blur border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {isEnhanced ? (
              <Sparkles className="h-5 w-5 text-primary" />
            ) : (
              <Eye className="h-5 w-5 text-primary" />
            )}
            {isEnhanced ? 'Enhanced Preview' : 'Original Preview'}
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={isEnhanced ? "default" : "outline"} className="text-xs">
              {isEnhanced ? 'After Enhancement' : 'Before Enhancement'}
            </Badge>
            {isEnhanced && enhancedVideoUrl && (
              <Button
                onClick={downloadEnhancedVideo}
                variant="ghost"
                size="sm"
                className="h-6 px-2"
              >
                <Download className="h-3 w-3" />
              </Button>
            )}
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative bg-black rounded-lg overflow-hidden">
          {videoUrl && (
            <video
              ref={videoRef}
              src={videoUrl}
              className="w-full h-auto max-h-96 cursor-pointer"
              onClick={handleVideoClick}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
            />
          )}
          
          {/* Video Controls Overlay */}
          <div className="absolute inset-0 bg-black/0 hover:bg-black/20 transition-colors duration-200 flex items-center justify-center">
            <div className="opacity-0 hover:opacity-100 transition-opacity duration-200">
              <Button
                onClick={togglePlay}
                variant="ghost"
                size="lg"
                className="h-16 w-16 rounded-full bg-black/50 hover:bg-black/70 text-white"
              >
                {isPlaying ? (
                  <Pause className="h-8 w-8" />
                ) : (
                  <Play className="h-8 w-8 ml-1" />
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Control Bar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              onClick={togglePlay}
              variant="outline"
              size="sm"
            >
              {isPlaying ? (
                <Pause className="h-4 w-4" />
              ) : (
                <Play className="h-4 w-4" />
              )}
            </Button>
            
            <Button
              onClick={toggleMute}
              variant="outline"
              size="sm"
            >
              {isMuted ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </Button>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-sm text-muted-foreground">
              {videoRef.current?.duration && formatDuration(videoRef.current.duration)}
            </div>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                if (videoRef.current) {
                  videoRef.current.requestFullscreen();
                }
              }}
            >
              <Maximize className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Video Info */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="space-y-1">
            <p className="text-muted-foreground">File Name</p>
            <p className="font-medium truncate">{selectedVideo.name}</p>
          </div>
          <div className="space-y-1">
            <p className="text-muted-foreground">File Size</p>
            <p className="font-medium">
              {(selectedVideo.size / (1024 * 1024)).toFixed(2)} MB
            </p>
          </div>
        </div>

        <div className="p-4 bg-muted/20 rounded-lg">
          <p className="text-sm text-muted-foreground text-center">
            {isEnhanced 
              ? 'This is your enhanced video with AI colorization, frame interpolation, and spectrum enhancement applied.'
              : 'This is your original video file. After enhancement, you\'ll see the processed version here.'
            }
          </p>
        </div>
      </CardContent>
    </Card>
  );
};