import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Monitor, 
  Play, 
  Square, 
  Settings, 
  Palette, 
  Zap,
  Eye,
  Volume2,
  Maximize,
  Download,
  SkipForward,
  Sun,
  Clock,
  Shield
} from 'lucide-react';
import { toast } from 'sonner';
import { UnifiedProcessingPipeline } from './UnifiedProcessingPipeline';
import { SceneDetectionProcessor } from '../algorithms/scene-detection/SceneDetectionProcessor';
import { DeOldifyColorizer } from '../algorithms/colorization/DeOldifyColorizer';
import { HDRToneMappingProcessor } from '../algorithms/hdr/HDRToneMappingProcessor';
import { TemporalConsistencyProcessor } from '../algorithms/temporal-consistency/TemporalConsistencyProcessor';
import { FastDVDNetDenoiser } from '../algorithms/denoising/FastDVDNetDenoiser';

interface StreamEnhancementSettings {
  colorBoost: number;
  sharpness: number;
  contrast: number;
  brightness: number;
  audioEnhance: boolean;
  autoEnhance: boolean;
}

export const NetflixStreamEnhancer = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [capturedStream, setCapturedStream] = useState<MediaStream | null>(null);
  const [enhancementSettings, setEnhancementSettings] = useState<StreamEnhancementSettings>({
    colorBoost: 50,
    sharpness: 30,
    contrast: 20,
    brightness: 10,
    audioEnhance: true,
    autoEnhance: false
  });

  // Start screen capture
  const startScreenCapture = async () => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          width: { ideal: 1920 },
          height: { ideal: 1080 },
          frameRate: { ideal: 60 }
        },
        audio: true
      });

      streamRef.current = stream;
      setCapturedStream(stream);
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }

      setIsCapturing(true);
      toast.success('Screen capture started! Now capturing your Netflix stream.');

      // Auto-enhance if enabled
      if (enhancementSettings.autoEnhance) {
        setTimeout(() => startEnhancement(), 1000);
      }

      // Handle stream end
      stream.getVideoTracks()[0].onended = () => {
        stopScreenCapture();
      };

    } catch (error) {
      console.error('Error starting screen capture:', error);
      toast.error('Failed to start screen capture. Please allow permissions.');
    }
  };

  // Stop screen capture
  const stopScreenCapture = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setCapturedStream(null);
    setIsCapturing(false);
    setIsEnhancing(false);
    toast.info('Screen capture stopped.');
  };

  // Start real-time enhancement
  const startEnhancement = () => {
    if (!capturedStream || !canvasRef.current || !videoRef.current) {
      toast.error('No stream to enhance');
      return;
    }

    setIsEnhancing(true);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const video = videoRef.current;

    if (!ctx) return;

    const processFrame = () => {
      if (!isEnhancing || !video || video.videoWidth === 0) return;

      // Set canvas size to match video
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      // Draw original frame
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      // Apply enhancements
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;

      // Apply color boost, contrast, brightness
      for (let i = 0; i < data.length; i += 4) {
        // Color boost
        data[i] = Math.min(255, data[i] * (1 + enhancementSettings.colorBoost / 100));     // Red
        data[i + 1] = Math.min(255, data[i + 1] * (1 + enhancementSettings.colorBoost / 100)); // Green
        data[i + 2] = Math.min(255, data[i + 2] * (1 + enhancementSettings.colorBoost / 100)); // Blue

        // Contrast and brightness
        data[i] = Math.min(255, Math.max(0, (data[i] - 128) * (1 + enhancementSettings.contrast / 100) + 128 + enhancementSettings.brightness));
        data[i + 1] = Math.min(255, Math.max(0, (data[i + 1] - 128) * (1 + enhancementSettings.contrast / 100) + 128 + enhancementSettings.brightness));
        data[i + 2] = Math.min(255, Math.max(0, (data[i + 2] - 128) * (1 + enhancementSettings.contrast / 100) + 128 + enhancementSettings.brightness));
      }

      ctx.putImageData(imageData, 0, 0);

      if (isEnhancing) {
        requestAnimationFrame(processFrame);
      }
    };

    processFrame();
    toast.success('Real-time enhancement started!');
  };

  // Stop enhancement
  const stopEnhancement = () => {
    setIsEnhancing(false);
    toast.info('Enhancement stopped.');
  };

  // Download enhanced frame
  const downloadFrame = () => {
    if (!canvasRef.current) return;
    
    const link = document.createElement('a');
    link.download = `netflix-enhanced-${Date.now()}.png`;
    link.href = canvasRef.current.toDataURL();
    link.click();
    toast.success('Enhanced frame downloaded!');
  };

  // Auto-enhance on settings change
  useEffect(() => {
    if (isEnhancing && enhancementSettings.autoEnhance) {
      // Restart enhancement with new settings
      stopEnhancement();
      setTimeout(startEnhancement, 100);
    }
  }, [enhancementSettings]);

  return (
    <div className="space-y-6">
      {/* Netflix Stream Enhancer Header */}
      <Card className="bg-gradient-to-r from-red-500/10 to-black/20 border-red-500/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Monitor className="w-5 h-5 text-red-500" />
            Netflix Stream Enhancer - Advanced Processing Suite
            <Badge variant="outline" className="bg-red-100 text-red-700">
              AI-Powered
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Professional-grade streaming enhancement with scene detection, AI colorization, HDR tone mapping, temporal consistency, and advanced denoising.
          </p>
          
          {/* Capture Controls */}
          <div className="flex gap-3">
            {!isCapturing ? (
              <Button
                onClick={startScreenCapture}
                variant="default"
                className="flex-1"
              >
                <Monitor className="w-4 h-4 mr-2" />
                Start Screen Capture
              </Button>
            ) : (
              <Button
                onClick={stopScreenCapture}
                variant="destructive"
                className="flex-1"
              >
                <Square className="w-4 h-4 mr-2" />
                Stop Capture
              </Button>
            )}

            {capturedStream && (
              <>
                {!isEnhancing ? (
                  <Button
                    onClick={startEnhancement}
                    variant="neon"
                  >
                    <Zap className="w-4 h-4 mr-2" />
                    Enhance
                  </Button>
                ) : (
                  <Button
                    onClick={stopEnhancement}
                    variant="outline"
                  >
                    <Palette className="w-4 h-4 mr-2" />
                    Stop Enhance
                  </Button>
                )}
              </>
            )}
          </div>

          {/* Status Indicators */}
          <div className="flex gap-2">
            <Badge variant={isCapturing ? "default" : "secondary"}>
              {isCapturing ? "Capturing" : "Idle"}
            </Badge>
            <Badge variant={isEnhancing ? "default" : "secondary"}>
              {isEnhancing ? "Enhancing" : "No Enhancement"}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Advanced Enhancement Tools */}
      {capturedStream && (
        <Tabs defaultValue="pipeline" className="w-full">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
            <TabsTrigger value="scene">
              <SkipForward className="w-4 h-4 mr-1" />
              Scene
            </TabsTrigger>
            <TabsTrigger value="colorize">
              <Palette className="w-4 h-4 mr-1" />
              Color
            </TabsTrigger>
            <TabsTrigger value="hdr">
              <Sun className="w-4 h-4 mr-1" />
              HDR
            </TabsTrigger>
            <TabsTrigger value="temporal">
              <Clock className="w-4 h-4 mr-1" />
              Temporal
            </TabsTrigger>
            <TabsTrigger value="denoise">
              <Shield className="w-4 h-4 mr-1" />
              Denoise
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pipeline" className="space-y-4">
            <UnifiedProcessingPipeline />
          </TabsContent>

          <TabsContent value="scene" className="space-y-4">
            <SceneDetectionProcessor />
          </TabsContent>

          <TabsContent value="colorize" className="space-y-4">
            <DeOldifyColorizer />
          </TabsContent>

          <TabsContent value="hdr" className="space-y-4">
            <HDRToneMappingProcessor />
          </TabsContent>

          <TabsContent value="temporal" className="space-y-4">
            <TemporalConsistencyProcessor />
          </TabsContent>

          <TabsContent value="denoise" className="space-y-4">
            <FastDVDNetDenoiser />
          </TabsContent>
        </Tabs>
      )}

      {/* Enhancement Settings */}
      {capturedStream && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5" />
              Enhancement Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Auto Enhancement */}
            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-2">
                <Eye className="w-4 h-4" />
                Auto Enhancement
              </Label>
              <Switch
                checked={enhancementSettings.autoEnhance}
                onCheckedChange={(checked) => 
                  setEnhancementSettings(prev => ({ ...prev, autoEnhance: checked }))
                }
              />
            </div>

            {/* Enhancement Sliders */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Color Boost: {enhancementSettings.colorBoost}%</Label>
                <Slider
                  value={[enhancementSettings.colorBoost]}
                  onValueChange={([value]) => 
                    setEnhancementSettings(prev => ({ ...prev, colorBoost: value }))
                  }
                  max={100}
                  step={5}
                />
              </div>

              <div className="space-y-2">
                <Label>Sharpness: {enhancementSettings.sharpness}%</Label>
                <Slider
                  value={[enhancementSettings.sharpness]}
                  onValueChange={([value]) => 
                    setEnhancementSettings(prev => ({ ...prev, sharpness: value }))
                  }
                  max={100}
                  step={5}
                />
              </div>

              <div className="space-y-2">
                <Label>Contrast: {enhancementSettings.contrast}%</Label>
                <Slider
                  value={[enhancementSettings.contrast]}
                  onValueChange={([value]) => 
                    setEnhancementSettings(prev => ({ ...prev, contrast: value }))
                  }
                  max={100}
                  step={5}
                />
              </div>

              <div className="space-y-2">
                <Label>Brightness: {enhancementSettings.brightness}</Label>
                <Slider
                  value={[enhancementSettings.brightness]}
                  onValueChange={([value]) => 
                    setEnhancementSettings(prev => ({ ...prev, brightness: value }))
                  }
                  min={-50}
                  max={50}
                  step={5}
                />
              </div>
            </div>

            {/* Audio Enhancement */}
            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-2">
                <Volume2 className="w-4 h-4" />
                Audio Enhancement
              </Label>
              <Switch
                checked={enhancementSettings.audioEnhance}
                onCheckedChange={(checked) => 
                  setEnhancementSettings(prev => ({ ...prev, audioEnhance: checked }))
                }
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stream Display */}
      {capturedStream && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Play className="w-5 h-5" />
                Enhanced Stream View
              </span>
              <div className="flex gap-2">
                <Button
                  onClick={downloadFrame}
                  variant="outline"
                  size="sm"
                  disabled={!isEnhancing}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Save Frame
                </Button>
                <Button variant="outline" size="sm">
                  <Maximize className="w-4 h-4 mr-2" />
                  Fullscreen
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative bg-black rounded-lg overflow-hidden">
              {/* Original Stream (hidden) */}
              <video
                ref={videoRef}
                autoPlay
                muted
                className="hidden"
              />
              
              {/* Enhanced Canvas */}
              <canvas
                ref={canvasRef}
                className="w-full h-auto max-h-96 object-contain"
                style={{ display: isEnhancing ? 'block' : 'none' }}
              />
              
              {/* Placeholder when not enhancing */}
              {!isEnhancing && capturedStream && (
                <div className="aspect-video flex items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <Monitor className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>Stream captured. Click "Enhance" to start processing.</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Instructions */}
      {!capturedStream && (
        <Card className="bg-gradient-to-r from-blue-500/5 to-purple-500/5 border-blue-500/20">
          <CardContent className="pt-6">
            <div className="text-center space-y-3">
              <h3 className="font-semibold">How to Use Netflix Stream Enhancer</h3>
              <div className="text-sm text-muted-foreground space-y-2">
                <p>1. Click "Start Screen Capture" and select your Netflix window</p>
                <p>2. Adjust enhancement settings to your preference</p>
                <p>3. Click "Enhance" to see the improved version in real-time</p>
                <p>4. Save enhanced frames or enjoy the live enhanced experience</p>
              </div>
              <div className="text-xs text-muted-foreground pt-2 border-t">
                ⚠️ This captures your screen content for personal enhancement only. 
                Original content remains with streaming providers.
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};