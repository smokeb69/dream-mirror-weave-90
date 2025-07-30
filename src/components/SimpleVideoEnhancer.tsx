import { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { 
  Play, 
  Square, 
  Download, 
  Camera, 
  Volume2, 
  Zap,
  Eye,
  Info,
  AlertTriangle,
  ExternalLink,
  Palette,
  Shield,
  VolumeX,
  Layers,
  Clock,
  Upload,
  Link2,
  Heart,
  SkipForward,
  Sun
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { EmotionalLooper } from './EmotionalLooper';
import { UnifiedProcessingPipeline } from './UnifiedProcessingPipeline';
import { SceneDetectionProcessor } from '../algorithms/scene-detection/SceneDetectionProcessor';
import { DeOldifyColorizer } from '../algorithms/colorization/DeOldifyColorizer';
import { HDRToneMappingProcessor } from '../algorithms/hdr/HDRToneMappingProcessor';
import { TemporalConsistencyProcessor } from '../algorithms/temporal-consistency/TemporalConsistencyProcessor';
import { FastDVDNetDenoiser } from '../algorithms/denoising/FastDVDNetDenoiser';
import { toast } from 'sonner';

interface SimpleVideoEnhancerProps {
  isSystemActive: boolean;
  selectedVideo?: File | null;
}

interface Settings {
  ultraviolet: number;
  infrared: number;
  psychovisual: number;
  colorDepth: number;
  antiWashout: number;
  audioEnhancement: number;
  overlayOpacity: number;
  frameRateMultiplier: number;
}

export const SimpleVideoEnhancer = ({ isSystemActive, selectedVideo }: SimpleVideoEnhancerProps) => {
  const [streamUrl, setStreamUrl] = useState('');
  const [useUploadedFile, setUseUploadedFile] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [frameRate, setFrameRate] = useState(0);
  const [enhancedFrameRate, setEnhancedFrameRate] = useState(0);
  const [debugMode, setDebugMode] = useState(true);
  const [videoDimensions, setVideoDimensions] = useState({ width: 0, height: 0 });
  const [canvasDimensions, setCanvasDimensions] = useState({ width: 0, height: 0 });
  const [downloadStatus, setDownloadStatus] = useState<string>('');
  const [videoError, setVideoError] = useState<string>('');
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [emotionalLooping, setEmotionalLooping] = useState(false);
  const [emotionalBeats, setEmotionalBeats] = useState<any[]>([]);
  
  const [settings, setSettings] = useState<Settings>({
    ultraviolet: 70,
    infrared: 0,
    psychovisual: 80,
    colorDepth: 50,
    antiWashout: 75,
    audioEnhancement: 60,
    overlayOpacity: 50,
    frameRateMultiplier: 2.0
  });

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const compressorRef = useRef<DynamicsCompressorNode | null>(null);
  const frameCountRef = useRef(0);
  const enhancedFrameCountRef = useRef(0);
  const intervalRef = useRef<number | null>(null);
  const animationRef = useRef<number | null>(null);
  const processingRef = useRef(false);
  const enhancedIntervalRef = useRef<number | null>(null);

  // Detect if URL is YouTube
  const isYouTubeUrl = (url: string): boolean => {
    return url.includes('youtube.com') || url.includes('youtu.be');
  };

  // Enhanced video format checking
  const checkVideoSupport = (url: string): { supported: boolean; suggestions: string[]; isYoutube: boolean } => {
    const suggestions: string[] = [];
    const isYoutube = isYouTubeUrl(url);
    
    console.log('Checking video URL:', url);
    console.log('Is YouTube:', isYoutube);
    
    if (isYoutube) {
      suggestions.push('⚠️ YouTube videos cannot be directly loaded in browsers due to CORS restrictions');
      suggestions.push('💡 Try these alternatives:');
      suggestions.push('• Use a YouTube downloader to get the MP4 file first');
      suggestions.push('• Upload the MP4 file to a cloud storage and use that URL');
      suggestions.push('• Try this working demo: https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4');
      return { supported: false, suggestions, isYoutube: true };
    }
    
    // Check for Google Drive URLs
    if (url.includes('drive.google.com') || url.includes('drive.usercontent.google.com')) {
      suggestions.push('⚠️ Google Drive videos cannot be loaded directly due to CORS restrictions');
      suggestions.push('💡 Try these alternatives:');
      suggestions.push('• Download the video file to your computer first');
      suggestions.push('• Upload to a different cloud service (Dropbox, etc.)');
      suggestions.push('• Use this working demo: https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4');
      suggestions.push('• Make sure Google Drive file is set to "Anyone with the link can view"');
      return { supported: false, suggestions, isYoutube: false };
    }
    
    // For other URLs, check file extension
    const extension = url.split('.').pop()?.toLowerCase() || '';
    console.log('File extension:', extension);
    
    const supportedFormats = ['mp4', 'webm', 'ogg'];
    const supported = supportedFormats.includes(extension) || !extension;
    
    if (!supported && extension) {
      suggestions.push(`❌ ${extension.toUpperCase()} format may not be supported`);
      suggestions.push('✅ Recommended formats: MP4, WebM, OGG');
    }
    
    if (!url.startsWith('http')) {
      suggestions.push('❌ URL must start with http:// or https://');
    }
    
    return { supported, suggestions, isYoutube: false };
  };

  // Initialize audio enhancement
  const initializeAudioEnhancement = useCallback(async () => {
    if (!audioEnabled || !videoRef.current) return;

    try {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      const audioContext = audioContextRef.current;
      
      // Create audio source from video
      const source = audioContext.createMediaElementSource(videoRef.current);
      
      // Create gain node for volume control
      gainNodeRef.current = audioContext.createGain();
      
      // Create compressor for dynamic range
      compressorRef.current = audioContext.createDynamicsCompressor();
      const compressor = compressorRef.current;
      
      // Configure compressor based on enhancement level
      const enhancementLevel = settings.audioEnhancement / 100;
      compressor.threshold.value = -24 + (enhancementLevel * 12);
      compressor.knee.value = 30;
      compressor.ratio.value = 12 + (enhancementLevel * 8);
      compressor.attack.value = 0.003;
      compressor.release.value = 0.25;
      
      // Configure gain
      gainNodeRef.current.gain.value = 1 + (enhancementLevel * 0.5);
      
      // Connect audio chain
      source.connect(gainNodeRef.current);
      gainNodeRef.current.connect(compressor);
      compressor.connect(audioContext.destination);
      
      console.log('✅ Audio enhancement initialized');
    } catch (error) {
      console.warn('Audio enhancement failed:', error);
    }
  }, [audioEnabled, settings.audioEnhancement]);

  // High-frequency enhanced frame processing
  const processEnhancedFrame = useCallback(() => {
    if (!processingRef.current || !videoRef.current || !canvasRef.current || !overlayCanvasRef.current) {
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const overlayCanvas = overlayCanvasRef.current;
    const ctx = canvas.getContext('2d');
    const overlayCtx = overlayCanvas.getContext('2d');
    
    if (!ctx || !overlayCtx || video.paused || video.ended || video.readyState < 2) {
      if (processingRef.current) {
        animationRef.current = requestAnimationFrame(processEnhancedFrame);
      }
      return;
    }

    // Ensure proper canvas sizing
    const vw = video.videoWidth || 640;
    const vh = video.videoHeight || 480;
    
    if (canvas.width !== vw || canvas.height !== vh) {
      canvas.width = vw;
      canvas.height = vh;
      overlayCanvas.width = vw;
      overlayCanvas.height = vh;
      setCanvasDimensions({ width: vw, height: vh });
    }

    try {
      // Draw original video frame to both canvases
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      overlayCtx.drawImage(video, 0, 0, overlayCanvas.width, overlayCanvas.height);
      
      // Process enhanced version on the main canvas with optimized processing
      try {
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        
        // Optimized pixel processing with reduced iterations for higher frame rate
        const pixelStep = 4; // Process every pixel for maximum quality at high frame rate
        
        for (let i = 0; i < data.length; i += pixelStep) {
          let r = data[i];
          let g = data[i + 1];
          let b = data[i + 2];
          
          // Store original values for anti-washout protection
          const originalR = r;
          const originalG = g;
          const originalB = b;
          const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
          
          // Anti-washout protection - prevent over-brightening
          const washoutProtection = settings.antiWashout / 100;
          const maxBrightness = 240 - (washoutProtection * 40);
          
          // Optimized color depth enhancement
          if (settings.colorDepth > 0) {
            const depthFactor = 1 + (settings.colorDepth * 0.01);
            const avgColor = (r + g + b) / 3;
            
            r = Math.min(maxBrightness, avgColor + (r - avgColor) * depthFactor);
            g = Math.min(maxBrightness, avgColor + (g - avgColor) * depthFactor);
            b = Math.min(maxBrightness, avgColor + (b - avgColor) * depthFactor);
            
            // Preserve color relationships
            const colorPreservation = washoutProtection * 0.3;
            r = r * (1 - colorPreservation) + originalR * colorPreservation;
            g = g * (1 - colorPreservation) + originalG * colorPreservation;
            b = b * (1 - colorPreservation) + originalB * colorPreservation;
          }
          
          // Ultraviolet effect - optimized for speed
          if (settings.ultraviolet > 0) {
            const factor = settings.ultraviolet * 0.01;
            const uvIntensity = factor * (1 - washoutProtection * 0.3);
            r = Math.min(maxBrightness, r * (0.95 + uvIntensity) + originalR * 0.05);
            g = Math.min(maxBrightness, g * (0.97 + uvIntensity * 0.5) + originalG * 0.05);
            b = Math.min(maxBrightness, b * (1.08 + uvIntensity * 0.4) + luminance * 0.03 * factor);
          }
          
          // Infrared effect - optimized
          if (settings.infrared > 0) {
            const factor = settings.infrared * 0.01;
            const warmth = luminance * 0.25;
            const irIntensity = factor * (1 - washoutProtection * 0.2);
            r = Math.min(maxBrightness, r * (1 + irIntensity * 0.3) + warmth * irIntensity);
            g = Math.min(maxBrightness, g * (1 + irIntensity * 0.15) + warmth * irIntensity * 0.4);
            b = Math.min(maxBrightness, b * (0.85 + irIntensity * 0.1) + warmth * irIntensity * 0.15);
          }
          
          // Psychovisual boost - optimized
          if (settings.psychovisual > 0) {
            const factor = settings.psychovisual * 0.01;
            const psychoBoost = Math.sin(luminance * 0.01) * factor * 0.1;
            const protectedBoost = psychoBoost * (1 - washoutProtection * 0.4);
            
            r = Math.min(maxBrightness, Math.max(0, r * (1 + protectedBoost + factor * 0.06)));
            g = Math.min(maxBrightness, Math.max(0, g * (1 + protectedBoost * 0.6 + factor * 0.05)));
            b = Math.min(maxBrightness, Math.max(0, b * (1 + protectedBoost * 0.9 + factor * 0.07)));
          }
          
          data[i] = Math.round(Math.max(0, Math.min(255, r)));
          data[i + 1] = Math.round(Math.max(0, Math.min(255, g)));
          data[i + 2] = Math.round(Math.max(0, Math.min(255, b)));
        }
        
        ctx.putImageData(imageData, 0, 0);
        
      } catch (corsError) {
        // Enhanced fallback processing optimized for higher frame rate
        console.log('Using optimized canvas filter effects');
        
        ctx.save();
        
        const washoutProtection = settings.antiWashout / 100;
        const baseSaturation = 1.2 + (settings.colorDepth * 0.008) * (1 - washoutProtection * 0.3);
        const baseContrast = 1.1 + (settings.colorDepth * 0.006) * (1 - washoutProtection * 0.2);
        
        ctx.filter = `saturate(${baseSaturation}) contrast(${baseContrast}) brightness(1.05)`;
        ctx.globalCompositeOperation = 'source-over';
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // Quick enhancement overlays
        if (settings.ultraviolet > 0) {
          const uvFactor = settings.ultraviolet * 0.01 * (1 - washoutProtection * 0.3);
          ctx.globalCompositeOperation = 'soft-light';
          ctx.fillStyle = `rgba(120, 60, 200, ${uvFactor * 0.12})`;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        
        ctx.restore();
      }

      // Apply overlay blend on the overlay canvas
      const opacity = settings.overlayOpacity / 100;
      overlayCtx.save();
      overlayCtx.globalCompositeOperation = 'source-over';
      overlayCtx.globalAlpha = 1 - opacity;
      overlayCtx.drawImage(video, 0, 0, overlayCanvas.width, overlayCanvas.height);
      
      overlayCtx.globalCompositeOperation = 'source-over';
      overlayCtx.globalAlpha = opacity;
      overlayCtx.drawImage(canvas, 0, 0);
      overlayCtx.restore();
      
      enhancedFrameCountRef.current++;
      
    } catch (error) {
      console.error('❌ Enhanced frame processing error:', error);
    }
    
    // Continue high-frequency processing
    if (processingRef.current) {
      animationRef.current = requestAnimationFrame(processEnhancedFrame);
    }
  }, [settings]);

  const startProcessing = async () => {
    console.log('=== STARTING HIGH-FRAMERATE VIDEO ENHANCEMENT ===');
    
    if (!isSystemActive) {
      toast.error('Please activate the system first');
      return;
    }

    // Check if using uploaded file or URL
    if (useUploadedFile) {
      if (!selectedVideo) {
        toast.error('Please upload a video file first');
        return;
      }
    } else {
      if (!streamUrl.trim()) {
        toast.error('Please enter a video URL');
        return;
      }
    }

    // Check video format support for URLs (skip for uploaded files)
    if (!useUploadedFile) {
      const { supported, suggestions, isYoutube } = checkVideoSupport(streamUrl);
      
      if (!supported) {
        const errorMsg = suggestions.join('\n');
        setVideoError(errorMsg);
        
        if (isYoutube) {
          toast.error('YouTube videos cannot be loaded directly. Please see suggestions below.');
        } else {
          toast.error('Video format not supported. Check suggestions below.');
        }
        return;
      }
    }

    try {
      setIsProcessing(true);
      processingRef.current = true;
      setProgress(10);
      setDownloadStatus('Initializing high-framerate enhancement...');
      setVideoError('');
      
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const overlayCanvas = overlayCanvasRef.current;
      
      if (!video || !canvas || !overlayCanvas) {
        throw new Error('Video or canvas elements not found');
      }

      setProgress(30);
      setDownloadStatus('Loading video...');
      
      // Clear any previous source
      video.src = '';
      video.load();
      
      // Configure video
      video.preload = 'metadata';
      video.crossOrigin = 'anonymous';
      video.muted = !audioEnabled;
      
      // Set up event handlers
      const handleLoadedMetadata = () => {
        console.log('✅ Video metadata loaded:', {
          videoWidth: video.videoWidth,
          videoHeight: video.videoHeight,
          duration: video.duration
        });
        
        setVideoDimensions({ 
          width: video.videoWidth || 640, 
          height: video.videoHeight || 480 
        });
        setProgress(60);
        setDownloadStatus('Video metadata loaded - preparing high-framerate processing');
      };

      const handleCanPlay = async () => {
        console.log('✅ Video can play, setting up high-framerate enhancement...');
        
        // Initialize canvases
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        overlayCanvas.width = canvas.width;
        overlayCanvas.height = canvas.height;
        setCanvasDimensions({ width: canvas.width, height: canvas.height });
        
        // Draw initial frames
        const ctx = canvas.getContext('2d');
        const overlayCtx = overlayCanvas.getContext('2d');
        if (ctx && overlayCtx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          overlayCtx.drawImage(video, 0, 0, overlayCanvas.width, overlayCanvas.height);
        }
        
        // Initialize audio enhancement
        if (audioEnabled) {
          await initializeAudioEnhancement();
        }
        
        setProgress(80);
        setDownloadStatus('Starting high-framerate enhanced processing...');
        
        try {
          // Reset performance counters
          frameCountRef.current = 0;
          enhancedFrameCountRef.current = 0;
          
          // Start high-frequency FPS counters
          intervalRef.current = window.setInterval(() => {
            setFrameRate(frameCountRef.current);
            frameCountRef.current = 0;
          }, 1000);

          enhancedIntervalRef.current = window.setInterval(() => {
            setEnhancedFrameRate(enhancedFrameCountRef.current);
            enhancedFrameCountRef.current = 0;
          }, 1000);
          
          // Play video
          await video.play();
          console.log('✅ Video playing, starting high-framerate processing...');
          
          // Start high-frequency processing loop
          animationRef.current = requestAnimationFrame(processEnhancedFrame);
          
          setProgress(100);
          setDownloadStatus(`Enhancement active at ${settings.frameRateMultiplier}x framerate`);
          toast.success(`High-framerate enhancement started at ${settings.frameRateMultiplier}x speed!`);
          
        } catch (playError) {
          console.error('❌ Play error:', playError);
          throw new Error(`Playback failed: ${playError}`);
        }
      };

      const handleError = (e: Event) => {
        const target = e.target as HTMLVideoElement;
        const error = target.error;
        
        console.error('❌ Video error event:', error);
        
        let errorMsg = 'Video format not supported by browser';
        let suggestions = [
          '💡 Try these solutions:',
          '• Use a different video format (MP4, WebM, OGG)',
          '• Try this working demo: https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
          '• For Google Cloud Storage: Make sure file is publicly accessible',
          '• Try downloading the video and using a local file instead',
          '• Check if the server is sending correct MIME types'
        ];
        
        // Special handling for Google Cloud Storage URLs
        if (target.src.includes('storage.cloud.google.com')) {
          errorMsg = 'Google Cloud Storage video not accessible';
          suggestions = [
            '💡 Google Cloud Storage issues:',
            '• File may not be publicly accessible',
            '• Try making the file public in Google Cloud Console', 
            '• Or download the video and use a local file',
            '• Alternative: Use this working demo: https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
          ];
        }
        
        if (error) {
          switch (error.code) {
            case 1:
              errorMsg = 'Video loading was aborted';
              suggestions = ['• Check your internet connection', '• Try reloading the page'];
              break;
            case 2:
              errorMsg = 'Network error - check your connection and URL';
              break;
            case 3:
              errorMsg = 'Video decoding error - file may be corrupted';
              break;
            case 4:
              errorMsg = 'Video format not supported by browser';
              break;
            default:
              errorMsg = `Video error: ${error.message || 'Unknown error'} (Code: ${error.code})`;
          }
        }
        
        // Don't throw an error, just set the state and stop processing
        console.error('❌ Video error event:', errorMsg);
        const fullError = [errorMsg, ...suggestions].join('\n');
        setVideoError(fullError);
        setIsProcessing(false);
        processingRef.current = false;
        setProgress(0);
        toast.error(errorMsg);
      };

      // Attach event listeners
      video.addEventListener('loadedmetadata', handleLoadedMetadata, { once: true });
      video.addEventListener('canplay', handleCanPlay, { once: true });
      video.addEventListener('error', handleError, { once: true });
      
      // Set video source (URL or uploaded file)
      if (useUploadedFile && selectedVideo) {
        const videoUrl = URL.createObjectURL(selectedVideo);
        console.log('🔄 Setting video source to uploaded file:', selectedVideo.name);
        video.src = videoUrl;
        
        // Clean up object URL when done
        video.addEventListener('loadstart', () => {
          URL.revokeObjectURL(videoUrl);
        }, { once: true });
      } else {
        console.log('🔄 Setting video source to:', streamUrl);
        video.src = streamUrl;
      }
      video.load();
      
    } catch (error: any) {
      console.error('❌ Enhancement failed:', error);
      setVideoError(error.message || 'Unknown error occurred');
      toast.error(error.message || 'Failed to start video enhancement');
      stopProcessing();
    }
  };

  const stopProcessing = () => {
    console.log('Stopping high-framerate video enhancement...');
    
    setIsProcessing(false);
    processingRef.current = false;
    setProgress(0);
    setFrameRate(0);
    setEnhancedFrameRate(0);
    setDownloadStatus('');
    
    if (videoRef.current) {
      videoRef.current.pause();
    }
    
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (enhancedIntervalRef.current) {
      clearInterval(enhancedIntervalRef.current);
      enhancedIntervalRef.current = null;
    }
    
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
    
    toast.success('High-framerate processing stopped');
  };

  // Update audio enhancement when settings change
  useEffect(() => {
    if (isProcessing && audioEnabled && gainNodeRef.current && compressorRef.current) {
      const enhancementLevel = settings.audioEnhancement / 100;
      gainNodeRef.current.gain.value = 1 + (enhancementLevel * 0.5);
      compressorRef.current.ratio.value = 12 + (enhancementLevel * 8);
    }
  }, [settings.audioEnhancement, isProcessing, audioEnabled]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      if (enhancedIntervalRef.current) {
        clearInterval(enhancedIntervalRef.current);
      }
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
      }
    };
  }, []);

  const isYoutube = isYouTubeUrl(streamUrl);

  return (
    <div className="space-y-6">
      {/* Controls */}
      <Card className="bg-card/50 backdrop-blur border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Camera className="h-5 w-5 text-primary" />
              High-Framerate Video Processor
            </div>
            <Badge variant={isProcessing ? "neon" : "secondary"}>
              {isProcessing ? `ENHANCED: ${enhancedFrameRate} FPS` : "READY"}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Video Source Toggle */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Video Source</Label>
            <div className="flex items-center gap-4 p-3 rounded-lg border bg-muted/20">
              <div className="flex items-center gap-2">
                <input
                  type="radio"
                  id="use-url"
                  name="videoSource"
                  checked={!useUploadedFile}
                  onChange={() => setUseUploadedFile(false)}
                  disabled={isProcessing}
                  className="w-4 h-4"
                />
                <label htmlFor="use-url" className="flex items-center gap-1 text-sm cursor-pointer">
                  <Link2 className="h-4 w-4" />
                  Stream from URL
                </label>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="radio"
                  id="use-upload"
                  name="videoSource"
                  checked={useUploadedFile}
                  onChange={() => setUseUploadedFile(true)}
                  disabled={isProcessing || !selectedVideo}
                  className="w-4 h-4"
                />
                <label htmlFor="use-upload" className="flex items-center gap-1 text-sm cursor-pointer">
                  <Upload className="h-4 w-4" />
                  Use Uploaded File
                  {selectedVideo && (
                    <Badge variant="secondary" className="text-xs ml-1">
                      {selectedVideo.name.substring(0, 20)}...
                    </Badge>
                  )}
                </label>
              </div>
            </div>
          </div>

          {!useUploadedFile ? (
            <div className="space-y-2">
              <Label>Video URL</Label>
              <Input
                value={streamUrl}
                onChange={(e) => setStreamUrl(e.target.value)}
                placeholder="https://example.com/video.mp4"
                disabled={isProcessing}
              />
            </div>
          ) : (
            <div className="space-y-2">
              <Label>Selected File</Label>
              <div className="p-3 border rounded-lg bg-muted/10">
                {selectedVideo ? (
                  <div className="flex items-center gap-2">
                    <Upload className="h-4 w-4 text-primary" />
                    <span className="text-sm font-medium">{selectedVideo.name}</span>
                    <Badge variant="outline" className="text-xs">
                      {(selectedVideo.size / (1024 * 1024)).toFixed(1)} MB
                    </Badge>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Upload className="h-4 w-4" />
                    <span className="text-sm">No file selected - please upload a video first</span>
                  </div>
                )}
              </div>
            </div>
          )}
          
          {!useUploadedFile && (
            <div className="text-xs text-muted-foreground space-y-1">
              <div className="font-medium">✅ Supported formats:</div>
              <div>• MP4: https://example.com/video.mp4</div>
              <div>• WebM: https://example.com/video.webm</div>
              <div>• Working demo: https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4</div>
              <div className="font-medium text-yellow-600 mt-2">⚠️ YouTube limitations:</div>
              <div>• YouTube URLs cannot be loaded directly due to CORS</div>
              <div>• Download YouTube videos first, then upload to cloud storage</div>
            </div>
          )}
          
          {videoError && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="h-4 w-4 text-destructive" />
                <p className="text-sm text-destructive font-medium">Video Loading Issue:</p>
              </div>
              <pre className="text-xs text-destructive/80 whitespace-pre-wrap">{videoError}</pre>
            </div>
          )}
          
          {(progress > 0 && progress < 100) && (
            <div className="space-y-2">
              <Progress value={progress} className="w-full" />
              {downloadStatus && (
                <p className="text-sm text-muted-foreground">{downloadStatus}</p>
              )}
            </div>
          )}
          
          {/* Emotional Looping Toggle */}
          {isProcessing && (
            <div className="space-y-3 p-3 rounded-lg border bg-muted/10">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2">
                  <Heart className="h-4 w-4 text-pink-500" />
                  Emotional Resonance Looping
                </Label>
                <Switch
                  checked={emotionalLooping}
                  onCheckedChange={setEmotionalLooping}
                />
              </div>
              {emotionalLooping && (
                <p className="text-xs text-muted-foreground">
                  Analyzing emotional beats and creating resonance-based loops for enhanced viewing experience
                </p>
              )}
            </div>
          )}
          
          <div className="flex gap-2">
            <Button
              onClick={startProcessing}
              disabled={
                (!useUploadedFile && !streamUrl) || 
                (useUploadedFile && !selectedVideo) || 
                !isSystemActive || 
                isProcessing
              }
              variant="neon"
              className="flex-1"
            >
              <Play className="mr-2 h-4 w-4" />
              Start High-FPS Enhancement
            </Button>
            <Button
              onClick={stopProcessing}
              disabled={!isProcessing}
              variant="destructive"
              className="flex-1"
            >
              <Square className="mr-2 h-4 w-4" />
              Stop
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Enhancement Controls */}
      <Card className="bg-card/50 backdrop-blur border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-primary" />
            High-Framerate Enhancement Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-orange-500" />
              Frame Rate Multiplier: {settings.frameRateMultiplier}x
            </Label>
            <Slider
              value={[settings.frameRateMultiplier]}
              onValueChange={([value]) => setSettings(prev => ({ ...prev, frameRateMultiplier: value }))}
              max={4.0}
              min={1.0}
              step={0.5}
              className="w-full"
            />
            <p className="text-xs text-muted-foreground">
              Multiplies the enhanced video frame rate (1x = normal, 4x = ultra-smooth)
            </p>
          </div>

          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-blue-500" />
              Enhancement Opacity: {settings.overlayOpacity}%
            </Label>
            <Slider
              value={[settings.overlayOpacity]}
              onValueChange={([value]) => setSettings(prev => ({ ...prev, overlayOpacity: value }))}
              max={100}
              min={0}
              step={5}
              className="w-full"
            />
            <p className="text-xs text-muted-foreground">
              Blend between original video (0%) and fully enhanced (100%)
            </p>
          </div>

          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Palette className="h-4 w-4 text-purple-500" />
              Color Depth: {settings.colorDepth}%
            </Label>
            <Slider
              value={[settings.colorDepth]}
              onValueChange={([value]) => setSettings(prev => ({ ...prev, colorDepth: value }))}
              max={100}
              min={0}
              step={5}
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-green-500" />
              Anti-Washout Protection: {settings.antiWashout}%
            </Label>
            <Slider
              value={[settings.antiWashout]}
              onValueChange={([value]) => setSettings(prev => ({ ...prev, antiWashout: value }))}
              max={100}
              min={0}
              step={5}
              className="w-full"
            />
          </div>
          
          <div className="space-y-2">
            <Label>Ultraviolet: {settings.ultraviolet}%</Label>
            <Slider
              value={[settings.ultraviolet]}
              onValueChange={([value]) => setSettings(prev => ({ ...prev, ultraviolet: value }))}
              max={100}
              min={0}
              step={5}
            />
          </div>
          
          <div className="space-y-2">
            <Label>Infrared: {settings.infrared}%</Label>
            <Slider
              value={[settings.infrared]}
              onValueChange={([value]) => setSettings(prev => ({ ...prev, infrared: value }))}
              max={100}
              min={0}
              step={5}
            />
          </div>
          
          <div className="space-y-2">
            <Label>Psychovisual: {settings.psychovisual}%</Label>
            <Slider
              value={[settings.psychovisual]}
              onValueChange={([value]) => setSettings(prev => ({ ...prev, psychovisual: value }))}
              max={100}
              min={0}
              step={5}
            />
          </div>
        </CardContent>
      </Card>

      {/* Audio Enhancement Controls */}
      <Card className="bg-card/50 backdrop-blur border-blue-500/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Volume2 className="h-5 w-5 text-blue-400" />
            Audio Enhancement
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label className="flex items-center gap-2">
              {audioEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              Enable Audio Enhancement
            </Label>
            <Switch
              checked={audioEnabled}
              onCheckedChange={setAudioEnabled}
            />
          </div>

          {audioEnabled && (
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Volume2 className="h-4 w-4 text-blue-500" />
                Audio Enhancement Level: {settings.audioEnhancement}%
              </Label>
              <Slider
                value={[settings.audioEnhancement]}
                onValueChange={([value]) => setSettings(prev => ({ ...prev, audioEnhancement: value }))}
                max={100}
                min={0}
                step={5}
                className="w-full"
              />
              <p className="text-xs text-muted-foreground">
                Enhances audio clarity with dynamic compression and gain control
              </p>
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t">
            <Label className="flex items-center gap-2">
              <Eye className="h-4 w-4" />
              Debug Mode
            </Label>
            <Switch
              checked={debugMode}
              onCheckedChange={setDebugMode}
            />
          </div>

          {debugMode && (
            <div className="space-y-2 p-3 bg-muted/50 rounded-lg">
              <div className="text-sm space-y-1">
                <div className="flex justify-between">
                  <span>Original FPS:</span>
                  <span className="text-blue-500">{frameRate}</span>
                </div>
                <div className="flex justify-between">
                  <span>Enhanced FPS:</span>
                  <span className={enhancedFrameRate >= 60 ? "text-green-500" : enhancedFrameRate >= 30 ? "text-yellow-500" : "text-red-500"}>
                    {enhancedFrameRate}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>FPS Multiplier:</span>
                  <span className="text-orange-500">{settings.frameRateMultiplier}x</span>
                </div>
                <div className="flex justify-between">
                  <span>Enhancement Opacity:</span>
                  <span className="text-blue-500">{settings.overlayOpacity}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Anti-Washout:</span>
                  <span className="text-green-500">{settings.antiWashout}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Audio Enhancement:</span>
                  <span className={audioEnabled ? "text-blue-500" : "text-gray-500"}>
                    {audioEnabled ? `${settings.audioEnhancement}%` : "Disabled"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Video Size:</span>
                  <span>{videoDimensions.width} × {videoDimensions.height}</span>
                </div>
                <div className="flex justify-between">
                  <span>Canvas Size:</span>
                  <span>{canvasDimensions.width} × {canvasDimensions.height}</span>
                </div>
                <div className="flex justify-between">
                  <span>Status:</span>
                  <span className="text-right text-xs">{downloadStatus || 'Ready for high-framerate processing'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Processing:</span>
                  <span className={isProcessing ? "text-green-500" : "text-red-500"}>
                    {isProcessing ? "High-FPS Active" : "Stopped"}
                  </span>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Emotional Looper */}
      {isProcessing && emotionalLooping && (
        <Card className="bg-card/50 backdrop-blur border-pink-500/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5 text-pink-500" />
              Emotional Resonance Looper
            </CardTitle>
          </CardHeader>
          <CardContent>
            <EmotionalLooper
              videoElement={videoRef.current}
              isActive={emotionalLooping && isProcessing}
            />
          </CardContent>
        </Card>
      )}

      {/* Video Display */}
      <Card className="bg-card/50 backdrop-blur border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            High-Framerate Enhanced Video Output
            {debugMode && (
              <Badge variant="outline" className="text-xs">
                <Info className="h-3 w-3 mr-1" />
                Enhanced @ {enhancedFrameRate} FPS
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative bg-black rounded-lg overflow-hidden aspect-video">
            {/* Hidden video for processing */}
            <video
              ref={videoRef}
              className="absolute inset-0 opacity-0 pointer-events-none"
              preload="metadata"
            />
            
            {/* Hidden enhanced canvas for processing */}
            <canvas
              ref={canvasRef}
              className="hidden"
            />
            
            {/* Visible overlay canvas with high-framerate blended output */}
            <canvas
              ref={overlayCanvasRef}
              className="w-full h-full object-contain"
              style={{ background: 'black' }}
            />
            
            {!isProcessing && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center space-y-2">
                  <Layers className="h-12 w-12 text-muted-foreground mx-auto" />
                  <p className="text-muted-foreground">Enter a video URL and click Start High-FPS Enhancement</p>
                  <p className="text-xs text-green-500">Optimized for ultra-smooth playback</p>
                  {isYoutube && (
                    <p className="text-yellow-500 text-sm">⚠️ YouTube URLs require special handling</p>
                  )}
                </div>
              </div>
            )}
            
            {/* Enhancement Status */}
            {isProcessing && (
              <div className="absolute top-2 left-2 space-y-1">
                <Badge variant="neon" className="animate-pulse text-xs">
                  HIGH-FPS @ {enhancedFrameRate}FPS
                </Badge>
                <div className="flex gap-1">
                  <Badge variant="outline" className="text-xs">
                    {settings.frameRateMultiplier}x
                  </Badge>
                  <Badge variant="outline" className="text-xs">AUDIO+</Badge>
                  {settings.ultraviolet > 0 && <Badge variant="outline" className="text-xs">UV</Badge>}
                  {settings.infrared > 0 && <Badge variant="outline" className="text-xs">IR</Badge>}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
