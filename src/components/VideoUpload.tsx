
import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, Film, X, FileVideo, Link, Globe, AlertCircle, Download, ExternalLink } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';

interface VideoUploadProps {
  onVideoSelect: (file: File | null) => void;
  selectedVideo: File | null;
}

export const VideoUpload = ({ onVideoSelect, selectedVideo }: VideoUploadProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const [streamUrl, setStreamUrl] = useState('');
  const [activeTab, setActiveTab] = useState('file');
  const [showYouTubeHelp, setShowYouTubeHelp] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      if (file.type.startsWith('video/')) {
        onVideoSelect(file);
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('video/')) {
      onVideoSelect(file);
    }
  };

  const removeVideo = () => {
    onVideoSelect(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const isYouTubeUrl = (url: string) => {
    return url.includes('youtube.com/watch') || 
           url.includes('youtu.be/') || 
           url.includes('youtube.com/embed/') ||
           url.includes('youtube.com/v/');
  };

  const handleUrlSubmit = () => {
    if (!streamUrl) {
      toast.error('Please enter a video URL');
      return;
    }

    // Check if it's a YouTube URL
    if (isYouTubeUrl(streamUrl)) {
      setShowYouTubeHelp(true);
      toast.warning('YouTube URLs detected - please see instructions below');
      return;
    }

    // For direct video URLs, create a fake file object
    const urlFile = new File([''], streamUrl.split('/').pop() || 'stream', {
      type: 'video/mp4'
    });
    Object.defineProperty(urlFile, 'stream', { value: true });
    Object.defineProperty(urlFile, 'url', { value: streamUrl });
    onVideoSelect(urlFile);
    toast.success('Video URL loaded successfully');
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const tryDemoVideo = () => {
    setStreamUrl('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4');
    setShowYouTubeHelp(false);
    toast.success('Demo video URL loaded');
  };

  return (
    <div className="space-y-4">
      {!selectedVideo ? (
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="file">Upload File</TabsTrigger>
            <TabsTrigger value="url">Stream URL</TabsTrigger>
          </TabsList>
          
          <TabsContent value="file" className="mt-4">
            <Card
              className={`relative border-2 border-dashed transition-all duration-200 ${
                isDragging
                  ? 'border-primary bg-primary/10'
                  : 'border-muted-foreground/25 hover:border-primary/50'
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <CardContent className="p-8 text-center">
                <div className="flex flex-col items-center gap-4">
                  <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                    <Upload className="h-8 w-8 text-primary" />
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold">Upload Video File</h3>
                    <p className="text-sm text-muted-foreground">
                      Drag and drop your video file here, or click to browse
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Supports MP4, AVI, MOV, WebM formats
                    </p>
                  </div>

                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    variant="outline"
                    className="gap-2"
                  >
                    <FileVideo className="h-4 w-4" />
                    Choose File
                  </Button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="video/*"
                    className="hidden"
                    onChange={handleFileSelect}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="url" className="mt-4">
            <Card className="border-primary/20">
              <CardContent className="p-6">
                <div className="flex flex-col items-center gap-4">
                  <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                    <Globe className="h-8 w-8 text-primary" />
                  </div>
                  
                  <div className="space-y-2 text-center">
                    <h3 className="text-lg font-semibold">Stream from URL</h3>
                    <p className="text-sm text-muted-foreground">
                      Enter a direct video URL (MP4, WebM, etc.)
                    </p>
                  </div>

                  <div className="w-full space-y-3">
                    <div className="space-y-2">
                      <Label htmlFor="stream-url">Direct Video URL</Label>
                      <Input
                        id="stream-url"
                        value={streamUrl}
                        onChange={(e) => {
                          setStreamUrl(e.target.value);
                          setShowYouTubeHelp(false);
                        }}
                        placeholder="https://example.com/video.mp4"
                        className="w-full"
                      />
                    </div>
                    
                    <div className="flex gap-2">
                      <Button
                        onClick={handleUrlSubmit}
                        disabled={!streamUrl}
                        variant="outline"
                        className="flex-1 gap-2"
                      >
                        <Link className="h-4 w-4" />
                        Load Video
                      </Button>
                      <Button
                        onClick={tryDemoVideo}
                        variant="secondary"
                        size="sm"
                      >
                        Try Demo
                      </Button>
                    </div>
                  </div>

                  {showYouTubeHelp && (
                    <Alert className="w-full border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950">
                      <AlertCircle className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
                      <AlertDescription className="text-sm">
                        <div className="space-y-3">
                          <p className="font-semibold text-yellow-800 dark:text-yellow-200">
                            YouTube URLs can't be used directly in web apps
                          </p>
                          
                          <div className="space-y-2 text-yellow-700 dark:text-yellow-300">
                            <p className="font-medium">To use YouTube videos:</p>
                            <ol className="list-decimal list-inside space-y-1 text-xs">
                              <li>Download the video using <code className="bg-yellow-100 dark:bg-yellow-900 px-1 rounded">yt-dlp</code> or similar tools</li>
                              <li>Convert to MP4 format if needed using <code className="bg-yellow-100 dark:bg-yellow-900 px-1 rounded">FFmpeg</code></li>
                              <li>Upload the downloaded MP4 file using the "Upload File" tab</li>
                            </ol>
                          </div>

                          <div className="flex gap-2 pt-2">
                            <Button
                              variant="outline"
                              size="sm"
                              className="gap-1 text-xs"
                              onClick={() => window.open('https://github.com/yt-dlp/yt-dlp', '_blank')}
                            >
                              <Download className="h-3 w-3" />
                              Get yt-dlp
                              <ExternalLink className="h-3 w-3" />
                            </Button>
                            <Button
                              variant="outline" 
                              size="sm"
                              className="gap-1 text-xs"
                              onClick={() => window.open('https://ffmpeg.org/download.html', '_blank')}
                            >
                              <Download className="h-3 w-3" />
                              Get FFmpeg
                              <ExternalLink className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      ) : (
        <Card className="border-primary/20 bg-card/50">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Film className="h-5 w-5 text-primary" />
                </div>
                  <div className="space-y-1">
                    <p className="font-medium truncate max-w-48">{selectedVideo.name}</p>
                    <div className="flex items-center gap-2">
                      {(selectedVideo as any).stream ? (
                        <Badge variant="destructive" className="text-xs animate-pulse">
                          LIVE STREAM
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="text-xs">
                          {formatFileSize(selectedVideo.size)}
                        </Badge>
                      )}
                      <Badge variant="outline" className="text-xs">
                        {selectedVideo.type.replace('video/', '').toUpperCase()}
                      </Badge>
                    </div>
                  </div>
              </div>
              
              <Button
                onClick={removeVideo}
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-destructive"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
