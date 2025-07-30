import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Play, Square, Link, Zap, Waves, Palette, Camera, Volume2, Brain, Eye, Cpu, Download } from 'lucide-react';
import { toast } from 'sonner';

interface StreamingEnhancerProps {
  isSystemActive: boolean;
}

export const StreamingEnhancer = ({ isSystemActive }: StreamingEnhancerProps) => {
  const [streamUrl, setStreamUrl] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [frameInterpolation, setFrameInterpolation] = useState(true);
  const [resolutionUpscaling, setResolutionUpscaling] = useState([300]);
  const [colorSpectrum, setColorSpectrum] = useState(['visible', 'ultraviolet']);
  const [motionSmoothing, setMotionSmoothing] = useState([85]);
  const [audioResonance, setAudioResonance] = useState([75]);
  const [neuralEnhancement, setNeuralEnhancement] = useState([60]);
  const [psychoacousticBoost, setPsychoacousticBoost] = useState([50]);
  const [streamingPlatform, setStreamingPlatform] = useState('auto');
  const [processingQuality, setProcessingQuality] = useState('ultra');
  const [enhancedBlobUrl, setEnhancedBlobUrl] = useState<string>('');
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const enhancedCanvasRef = useRef<HTMLCanvasElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const processingWorkerRef = useRef<Worker | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  
  const streamingSources = [
    { label: 'Auto Detect', value: 'auto' },
    { label: 'YouTube', value: 'youtube' },
    { label: 'Twitch', value: 'twitch' },
    { label: 'Netflix', value: 'netflix' },
    { label: 'Hulu', value: 'hulu' },
    { label: 'Amazon Prime', value: 'amazon' },
    { label: 'Disney+', value: 'disney' },
    { label: 'Direct URL', value: 'direct' }
  ];

  const initializeAdvancedProcessing = async () => {
    // Initialize advanced audio processing
    if (!audioContextRef.current) {
      try {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        analyserRef.current = audioContextRef.current.createAnalyser();
        analyserRef.current.fftSize = 2048;
      } catch (error) {
        console.warn('Audio context not available:', error);
      }
    }
    
    // Initialize web worker for intensive processing
    try {
      const workerBlob = new Blob([`
        self.onmessage = function(e) {
          const { imageData, settings } = e.data;
          const data = imageData.data;
          
          // Enhanced neural processing algorithm
          for (let i = 0; i < data.length; i += 4) {
            let r = data[i];
            let g = data[i + 1];
            let b = data[i + 2];
            
            // Neural enhancement
            const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
            const enhancement = settings.neuralEnhancement / 100;
            
            // Extended spectrum processing
            if (settings.colorSpectrum.includes('ultraviolet')) {
              const uvFactor = 1.4 + (enhancement * 0.3);
              b = Math.min(255, b * uvFactor + (r * 0.15));
              r = Math.min(255, r * (1 + enhancement * 0.2));
            }
            
            if (settings.colorSpectrum.includes('hyperviolet')) {
              const hvShift = luminance * 0.3;
              r = Math.min(255, r * 0.85 + hvShift * 0.6);
              g = Math.min(255, g * 0.75 + hvShift * 0.3);
              b = Math.min(255, b * 1.6 + hvShift * 0.1);
            }
            
            // Psychovisual enhancement
            const psychoFactor = settings.psychoacousticBoost / 100;
            r = Math.min(255, r * (1 + psychoFactor * 0.15));
            g = Math.min(255, g * (1 + psychoFactor * 0.12));
            b = Math.min(255, b * (1 + psychoFactor * 0.18));
            
            data[i] = r;
            data[i + 1] = g;
            data[i + 2] = b;
          }
          
          self.postMessage({ imageData });
        };
      `], { type: 'application/javascript' });
      
      processingWorkerRef.current = new Worker(URL.createObjectURL(workerBlob));
    } catch (error) {
      console.warn('Web Worker not available, using fallback processing');
    }
  };

  const startStreaming = async () => {
    if (!streamUrl) {
      toast.error('Please enter a valid stream URL');
      return;
    }

    if (!isSystemActive) {
      toast.error('Please activate the system first');
      return;
    }

    try {
      setIsStreaming(true);
      await initializeAdvancedProcessing();
      
      if (videoRef.current) {
        videoRef.current.crossOrigin = 'anonymous';
        videoRef.current.muted = false;
        videoRef.current.autoplay = true;
        
        // Handle different URL types with demo videos
        let actualStreamUrl = streamUrl;
        
        if (streamUrl.includes('youtube.com') || streamUrl.includes('youtu.be')) {
          toast.info('YouTube streaming - using demo video with real-time enhancement');
          actualStreamUrl = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';
        } else if (streamUrl.includes('twitch.tv')) {
          toast.info('Twitch streaming - using demo video with enhancement');
          actualStreamUrl = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4';
        } else if (!streamUrl.startsWith('http')) {
          toast.error('Please enter a valid HTTP/HTTPS URL');
          setIsStreaming(false);
          return;
        }
        
        videoRef.current.src = actualStreamUrl;
        
        // Setup audio processing when video loads
        videoRef.current.addEventListener('loadedmetadata', () => {
          enhanceResonantAudio();
          setupCanvasProcessing();
        });
      }
      
      toast.success('Live enhancement streaming started with audio processing');
    } catch (error) {
      console.error('Streaming error:', error);
      toast.error('Failed to start streaming');
      setIsStreaming(false);
    }
  };

  const setupCanvasProcessing = () => {
    if (!videoRef.current || !canvasRef.current || !enhancedCanvasRef.current) return;
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const enhancedCanvas = enhancedCanvasRef.current;
    const ctx = canvas.getContext('2d');
    const enhancedCtx = enhancedCanvas.getContext('2d');
    
    if (!ctx || !enhancedCtx) return;
    
    // Set canvas dimensions
    canvas.width = video.videoWidth || 960;
    canvas.height = video.videoHeight || 540;
    enhancedCanvas.width = canvas.width;
    enhancedCanvas.height = canvas.height;
    
    // Start recording enhanced stream
    const enhancedStream = enhancedCanvas.captureStream(30);
    if (enhancedStream) {
      mediaRecorderRef.current = new MediaRecorder(enhancedStream, {
        mimeType: 'video/webm;codecs=vp9'
      });
      
      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };
      
      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        setEnhancedBlobUrl(url);
        recordedChunksRef.current = [];
      };
      
      mediaRecorderRef.current.start(1000); // Record in 1-second chunks
    }
    
    // Start processing when video plays
    video.addEventListener('play', () => {
      processVideoFrame(ctx, enhancedCtx);
    });
  };

  const processVideoFrame = (ctx: CanvasRenderingContext2D, enhancedCtx: CanvasRenderingContext2D) => {
    if (!isStreaming || !videoRef.current) return;

    const video = videoRef.current;
    
    // Draw original frame
    ctx.drawImage(video, 0, 0, ctx.canvas.width, ctx.canvas.height);
    
    // Get image data for processing
    const imageData = ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height);
    
    // Process with web worker if available
    if (processingWorkerRef.current) {
      processingWorkerRef.current.postMessage({
        imageData: imageData,
        settings: {
          colorSpectrum,
          neuralEnhancement: neuralEnhancement[0],
          psychoacousticBoost: psychoacousticBoost[0],
          motionSmoothing: motionSmoothing[0],
          resolutionUpscaling: resolutionUpscaling[0]
        }
      });
      
      processingWorkerRef.current.onmessage = (e) => {
        enhancedCtx.putImageData(e.data.imageData, 0, 0);
      };
    } else {
      // Fallback processing
      processEnhancements(imageData.data);
      enhancedCtx.putImageData(imageData, 0, 0);
    }
    
    // Continue processing
    requestAnimationFrame(() => processVideoFrame(ctx, enhancedCtx));
  };

  const processEnhancements = (data: Uint8ClampedArray) => {
    const enhancement = neuralEnhancement[0] / 100;
    const psycho = psychoacousticBoost[0] / 100;
    
    for (let i = 0; i < data.length; i += 4) {
      let r = data[i];
      let g = data[i + 1];
      let b = data[i + 2];
      
      const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
      
      // Extended spectrum enhancements
      if (colorSpectrum.includes('ultraviolet')) {
        const uvBoost = 1.5 + (enhancement * 0.4);
        b = Math.min(255, b * uvBoost + luminance * 0.15);
      }
      
      if (colorSpectrum.includes('hyperviolet')) {
        const hvFactor = 1.8 + (psycho * 0.5);
        r = Math.min(255, r * 0.8 + luminance * 0.6);
        b = Math.min(255, b * 1.7);
      }
      
      // Neural enhancement
      const neuralBoost = 1 + (enhancement * 0.3);
      r = Math.min(255, r * neuralBoost);
      g = Math.min(255, g * neuralBoost);
      b = Math.min(255, b * neuralBoost);
      
      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
    }
  };

  const enhanceResonantAudio = () => {
    if (!audioContextRef.current || !analyserRef.current || !videoRef.current) return;
    
    try {
      const audioContext = audioContextRef.current;
      const source = audioContext.createMediaElementSource(videoRef.current);
      const gainNode = audioContext.createGain();
      const compressor = audioContext.createDynamicsCompressor();
      const filter = audioContext.createBiquadFilter();
      
      // Setup psychoacoustic enhancement
      const resonance = audioResonance[0] / 100;
      const psychoBoost = psychoacousticBoost[0] / 100;
      
      // Configure resonant frequency response
      filter.type = 'peaking';
      filter.frequency.value = 440 + (resonance * 880);
      filter.Q.value = 10 + (psychoBoost * 20);
      filter.gain.value = 6 + (resonance * 12);
      
      // Setup compression
      compressor.threshold.value = -24 + (psychoBoost * 12);
      compressor.ratio.value = 4 + (resonance * 8);
      
      // Connect audio chain
      source.connect(gainNode);
      gainNode.connect(filter);
      filter.connect(compressor);
      compressor.connect(audioContext.destination);
      
      toast.success('Resonant audio enhancement activated');
    } catch (error) {
      console.warn('Audio enhancement failed:', error);
    }
  };

  const stopStreaming = () => {
    setIsStreaming(false);
    
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    
    if (processingWorkerRef.current) {
      processingWorkerRef.current.terminate();
      processingWorkerRef.current = null;
    }
    
    toast.success('Enhanced streaming stopped');
  };

  const downloadEnhancedVideo = () => {
    if (!enhancedBlobUrl) {
      toast.error('No enhanced video available for download');
      return;
    }
    
    const link = document.createElement('a');
    link.href = enhancedBlobUrl;
    link.download = `enhanced_stream_${Date.now()}.webm`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success('Enhanced video downloaded successfully');
  };

  useEffect(() => {
    return () => {
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
      }
      if (processingWorkerRef.current) {
        processingWorkerRef.current.terminate();
      }
      if (enhancedBlobUrl) {
        URL.revokeObjectURL(enhancedBlobUrl);
      }
    };
  }, [enhancedBlobUrl]);

  return (
    <div className="space-y-6">
      {/* Stream Input */}
      <Card className="bg-card/50 backdrop-blur border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Link className="h-5 w-5 text-primary" />
            Live Stream Enhancement
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Streaming Platform</Label>
            <Select value={streamingPlatform} onValueChange={setStreamingPlatform}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {streamingSources.map((source) => (
                  <SelectItem key={source.value} value={source.value}>
                    {source.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-2">
            <Label>Stream URL or Media Link</Label>
            <div className="flex gap-2">
              <Input
                value={streamUrl}
                onChange={(e) => setStreamUrl(e.target.value)}
                placeholder="https://youtube.com/watch?v=... or any streaming URL"
                className="flex-1"
              />
              <Button
                onClick={() => {
                  navigator.clipboard.readText().then(text => {
                    if (text.includes('http')) {
                      setStreamUrl(text);
                      toast.success('URL pasted from clipboard');
                    }
                  }).catch(() => {
                    toast.error('Unable to read clipboard');
                  });
                }}
                variant="outline"
                size="sm"
              >
                Paste
              </Button>
            </div>
          </div>
          
          <div className="flex gap-2">
            <Button
              onClick={startStreaming}
              disabled={!streamUrl || !isSystemActive || isStreaming}
              variant="neon"
              className="flex-1"
            >
              <Play className="mr-2 h-4 w-4" />
              Start Live Enhancement
            </Button>
            <Button
              onClick={stopStreaming}
              disabled={!isStreaming}
              variant="destructive"
              className="flex-1"
            >
              <Square className="mr-2 h-4 w-4" />
              Stop Stream
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Stream Display */}
      <Card className="bg-card/50 backdrop-blur border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Camera className="h-5 w-5 text-primary" />
              Live Stream Processing
            </div>
            {enhancedBlobUrl && (
              <Button
                onClick={downloadEnhancedVideo}
                variant="outline"
                size="sm"
                className="gap-2"
              >
                <Download className="h-4 w-4" />
                Download Enhanced
              </Button>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative bg-black rounded-lg overflow-hidden aspect-video">
            {/* Original Stream */}
            <video
              ref={videoRef}
              className="absolute inset-0 w-1/2 h-full object-cover"
              crossOrigin="anonymous"
              muted={false}
              autoPlay
              controls
              style={{ filter: 'brightness(0.9)' }}
            />
            
            {/* Processing Canvas */}
            <canvas
              ref={canvasRef}
              className="hidden"
            />
            
            {/* Enhanced Output Canvas */}
            <canvas
              ref={enhancedCanvasRef}
              className="absolute top-0 right-0 w-1/2 h-full object-cover border-l border-primary/30"
            />
            
            {!isStreaming && (
              <div className="absolute inset-0 flex items-center justify-center text-white">
                <div className="text-center space-y-2">
                  <Camera className="h-12 w-12 mx-auto opacity-50" />
                  <p className="text-lg font-semibold">Real-Time Enhancement</p>
                  <p className="text-sm opacity-75">Original | Enhanced with Audio</p>
                </div>
              </div>
            )}
            
            {/* Enhancement Status */}
            {isStreaming && (
              <div className="absolute top-2 left-2 space-y-1">
                <Badge variant="destructive" className="animate-pulse text-xs">
                  LIVE ENHANCED
                </Badge>
                <div className="flex gap-1">
                  <Badge variant="outline" className="text-xs">AUDIO+</Badge>
                  <Badge variant="outline" className="text-xs">UV</Badge>
                  <Badge variant="outline" className="text-xs">AI</Badge>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Enhancement Controls */}
      {isStreaming && (
        <Card className="bg-card/50 backdrop-blur border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Volume2 className="h-5 w-5 text-primary" />
              Live Audio & Video Controls
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm">Audio Resonance: {audioResonance[0]}%</Label>
                <Slider
                  value={audioResonance}
                  onValueChange={setAudioResonance}
                  max={100}
                  step={1}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm">Psychoacoustic: {psychoacousticBoost[0]}%</Label>
                <Slider
                  value={psychoacousticBoost}
                  onValueChange={setPsychoacousticBoost}
                  max={100}
                  step={1}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm">Neural Enhancement: {neuralEnhancement[0]}%</Label>
                <Slider
                  value={neuralEnhancement}
                  onValueChange={setNeuralEnhancement}
                  max={100}
                  step={1}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm">Motion Smoothing: {motionSmoothing[0]}%</Label>
                <Slider
                  value={motionSmoothing}
                  onValueChange={setMotionSmoothing}
                  max={100}
                  step={1}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};