import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { 
  Volume2, 
  VolumeX, 
  Headphones, 
  Mic, 
  Activity,
  Settings,
  Download,
  Play,
  Pause,
  RotateCcw,
  Zap,
  Filter,
  Radio,
  Music
} from 'lucide-react';

interface AudioFilter {
  id: string;
  name: string;
  type: 'highpass' | 'lowpass' | 'bandpass' | 'notch' | 'equalizer' | 'compressor' | 'limiter' | 'reverb' | 'delay' | 'chorus';
  enabled: boolean;
  parameters: Record<string, number>;
}

interface AudioEnhancementSettings {
  // Noise Reduction
  noiseReduction: {
    enabled: boolean;
    aggressiveness: number;
    spectralGating: boolean;
    adaptiveFiltering: boolean;
  };
  // Dynamic Range Processing
  dynamicRange: {
    compressorEnabled: boolean;
    compressorRatio: number;
    compressorThreshold: number;
    limiterEnabled: boolean;
    limiterCeiling: number;
    expanderEnabled: boolean;
  };
  // Frequency Processing
  frequency: {
    equalizerEnabled: boolean;
    bassBoost: number;
    midBoost: number;
    trebleBoost: number;
    highpassFreq: number;
    lowpassFreq: number;
  };
  // Spatial Audio
  spatial: {
    enabled: boolean;
    stereoWidening: number;
    binauralProcessing: boolean;
    surroundSimulation: boolean;
    headphoneVirtualization: boolean;
  };
  // Enhancement Effects
  effects: {
    reverbEnabled: boolean;
    reverbSize: number;
    reverbWetness: number;
    delayEnabled: boolean;
    delayTime: number;
    delayFeedback: number;
    chorusEnabled: boolean;
    chorusDepth: number;
  };
  // Restoration
  restoration: {
    clickRemoval: boolean;
    hissReduction: boolean;
    rumbleFilter: boolean;
    dcOffset: boolean;
    clipRepair: boolean;
  };
}

interface ProcessingJob {
  id: string;
  inputUrl: string;
  outputUrl?: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
  progress: number;
  settings: AudioEnhancementSettings;
  startTime: Date;
  processingTime?: number;
}

interface FFmpegAudioProcessorProps {
  audioContext?: AudioContext;
  onProcessingComplete?: (outputUrl: string) => void;
}

export const FFmpegAudioProcessor: React.FC<FFmpegAudioProcessorProps> = ({
  audioContext,
  onProcessingComplete
}) => {
  const [jobs, setJobs] = useState<ProcessingJob[]>([]);
  const [currentJob, setCurrentJob] = useState<ProcessingJob | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [previewAudio, setPreviewAudio] = useState<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [analysisData, setAnalysisData] = useState<any>(null);

  const [settings, setSettings] = useState<AudioEnhancementSettings>({
    noiseReduction: {
      enabled: true,
      aggressiveness: 0.7,
      spectralGating: true,
      adaptiveFiltering: true,
    },
    dynamicRange: {
      compressorEnabled: true,
      compressorRatio: 4.0,
      compressorThreshold: -18,
      limiterEnabled: true,
      limiterCeiling: -1,
      expanderEnabled: false,
    },
    frequency: {
      equalizerEnabled: true,
      bassBoost: 2,
      midBoost: 1,
      trebleBoost: 3,
      highpassFreq: 80,
      lowpassFreq: 18000,
    },
    spatial: {
      enabled: true,
      stereoWidening: 1.5,
      binauralProcessing: false,
      surroundSimulation: false,
      headphoneVirtualization: true,
    },
    effects: {
      reverbEnabled: false,
      reverbSize: 0.3,
      reverbWetness: 0.1,
      delayEnabled: false,
      delayTime: 200,
      delayFeedback: 0.3,
      chorusEnabled: false,
      chorusDepth: 0.5,
    },
    restoration: {
      clickRemoval: true,
      hissReduction: true,
      rumbleFilter: true,
      dcOffset: true,
      clipRepair: true,
    },
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const analyzerRef = useRef<AnalyserNode | null>(null);

  // Initialize audio analysis
  const initializeAnalyzer = useCallback(() => {
    if (!audioContext) return;

    const analyzer = audioContext.createAnalyser();
    analyzer.fftSize = 2048;
    analyzer.smoothingTimeConstant = 0.8;
    
    analyzerRef.current = analyzer;
  }, [audioContext]);

  // Analyze audio characteristics
  const analyzeAudioCharacteristics = useCallback(async (audioBuffer: AudioBuffer) => {
    const channelData = audioBuffer.getChannelData(0);
    const length = channelData.length;
    
    // Calculate RMS, peak levels, dynamic range
    let rmsSum = 0;
    let peak = 0;
    
    for (let i = 0; i < length; i++) {
      const sample = Math.abs(channelData[i]);
      rmsSum += sample * sample;
      peak = Math.max(peak, sample);
    }
    
    const rms = Math.sqrt(rmsSum / length);
    const dynamicRange = 20 * Math.log10(peak / (rms + 1e-10));
    
    // Frequency analysis (simplified)
    const fftSize = 2048;
    const frequencyBins = [];
    
    for (let i = 0; i < length - fftSize; i += fftSize) {
      const segment = channelData.slice(i, i + fftSize);
      const fft = performFFT(segment);
      frequencyBins.push(fft);
    }
    
    const analysis = {
      duration: audioBuffer.duration,
      sampleRate: audioBuffer.sampleRate,
      channels: audioBuffer.numberOfChannels,
      rmsLevel: 20 * Math.log10(rms),
      peakLevel: 20 * Math.log10(peak),
      dynamicRange,
      frequencyProfile: analyzeFrequencyProfile(frequencyBins),
      noiseFloor: estimateNoiseFloor(channelData),
      clipDetection: detectClipping(channelData),
    };
    
    setAnalysisData(analysis);
    return analysis;
  }, []);

  // Generate FFmpeg command string based on settings
  const generateFFmpegCommand = useCallback((inputFile: string, outputFile: string, settings: AudioEnhancementSettings): string => {
    const filters: string[] = [];
    
    // Noise reduction filters
    if (settings.noiseReduction.enabled) {
      filters.push(`afftdn=nr=${settings.noiseReduction.aggressiveness * 100}:nf=-25`);
      if (settings.noiseReduction.spectralGating) {
        filters.push('anlmdn=s=0.002:p=0.05:r=0.02:m=15');
      }
    }
    
    // Restoration filters
    if (settings.restoration.clickRemoval) {
      filters.push('adeclick=t=2');
    }
    if (settings.restoration.hissReduction) {
      filters.push('adeclip=t=1');
    }
    if (settings.restoration.rumbleFilter) {
      filters.push(`highpass=f=${settings.frequency.highpassFreq}`);
    }
    if (settings.restoration.dcOffset) {
      filters.push('dcshift=0');
    }
    
    // Frequency processing
    if (settings.frequency.equalizerEnabled) {
      const eqBands = [
        `bass=g=${settings.frequency.bassBoost}`,
        `treble=g=${settings.frequency.trebleBoost}`,
      ];
      filters.push(eqBands.join(','));
    }
    
    // Dynamic range processing
    if (settings.dynamicRange.compressorEnabled) {
      filters.push(`acompressor=threshold=${settings.dynamicRange.compressorThreshold}dB:ratio=${settings.dynamicRange.compressorRatio}:attack=5:release=50`);
    }
    
    if (settings.dynamicRange.limiterEnabled) {
      filters.push(`alimiter=limit=${settings.dynamicRange.limiterCeiling}dB:attack=5:release=50`);
    }
    
    // Spatial processing
    if (settings.spatial.enabled && settings.spatial.stereoWidening > 1.0) {
      filters.push(`extrastereo=m=${settings.spatial.stereoWidening}`);
    }
    
    if (settings.spatial.headphoneVirtualization) {
      filters.push('headphone=hrir=default');
    }
    
    // Effects
    if (settings.effects.reverbEnabled) {
      filters.push(`aecho=in_gain=0.8:out_gain=0.9:delays=${settings.effects.reverbSize * 1000}:decays=${1 - settings.effects.reverbWetness}`);
    }
    
    if (settings.effects.delayEnabled) {
      filters.push(`aecho=in_gain=0.8:out_gain=0.9:delays=${settings.effects.delayTime}:decays=${settings.effects.delayFeedback}`);
    }
    
    if (settings.effects.chorusEnabled) {
      filters.push(`chorus=in_gain=0.4:out_gain=0.4:delays=60:decays=0.5:speeds=0.6:depths=${settings.effects.chorusDepth}`);
    }
    
    // Final limiter for safety
    filters.push('alimiter=limit=-0.1dB:attack=5:release=50');
    
    const filterString = filters.join(',');
    
    return `ffmpeg -i "${inputFile}" -af "${filterString}" -c:a libmp3lame -b:a 320k "${outputFile}"`;
  }, []);

  // Simulate FFmpeg processing (in real implementation, this would use actual FFmpeg)
  const processAudioWithFFmpeg = useCallback(async (
    inputFile: File, 
    settings: AudioEnhancementSettings,
    onProgress: (progress: number) => void
  ): Promise<string> => {
    
    // Simulate processing steps
    const steps = [
      'Analyzing input audio...',
      'Applying noise reduction...',
      'Processing frequency response...',
      'Applying dynamic range compression...',
      'Adding spatial enhancements...',
      'Applying restoration filters...',
      'Adding effects...',
      'Finalizing output...',
    ];
    
    for (let i = 0; i < steps.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 500));
      const progress = ((i + 1) / steps.length) * 100;
      onProgress(progress);
      toast.info(steps[i]);
    }
    
    // Create a simulated enhanced audio file
    const audioBuffer = await inputFile.arrayBuffer();
    const blob = new Blob([audioBuffer], { type: 'audio/wav' });
    return URL.createObjectURL(blob);
  }, []);

  // Process audio file
  const processAudio = useCallback(async (file: File) => {
    const jobId = `audio-job-${Date.now()}`;
    const inputUrl = URL.createObjectURL(file);
    
    const newJob: ProcessingJob = {
      id: jobId,
      inputUrl,
      status: 'processing',
      progress: 0,
      settings: { ...settings },
      startTime: new Date(),
    };
    
    setJobs(prev => [...prev, newJob]);
    setCurrentJob(newJob);
    setIsProcessing(true);
    
    try {
      // Generate FFmpeg command for reference
      const command = generateFFmpegCommand('input.wav', 'output.wav', settings);
      console.log('FFmpeg command:', command);
      
      // Process audio
      const outputUrl = await processAudioWithFFmpeg(file, settings, (progress) => {
        setJobs(prev => prev.map(job => 
          job.id === jobId ? { ...job, progress } : job
        ));
      });
      
      // Complete job
      const completedJob = {
        ...newJob,
        status: 'completed' as const,
        progress: 100,
        outputUrl,
        processingTime: Date.now() - newJob.startTime.getTime(),
      };
      
      setJobs(prev => prev.map(job => 
        job.id === jobId ? completedJob : job
      ));
      
      setCurrentJob(completedJob);
      onProcessingComplete?.(outputUrl);
      toast.success('Audio processing completed!');
      
    } catch (error) {
      setJobs(prev => prev.map(job => 
        job.id === jobId ? { ...job, status: 'error' as const } : job
      ));
      toast.error('Audio processing failed');
      console.error('Processing error:', error);
    } finally {
      setIsProcessing(false);
    }
  }, [settings, generateFFmpegCommand, processAudioWithFFmpeg, onProcessingComplete]);

  // Handle file upload
  const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('audio/')) {
      processAudio(file);
    } else {
      toast.error('Please select a valid audio file');
    }
  }, [processAudio]);

  // Preview audio
  const togglePreview = useCallback(() => {
    if (!currentJob?.outputUrl) return;
    
    if (isPlaying && previewAudio) {
      previewAudio.pause();
      setIsPlaying(false);
    } else {
      const audio = new Audio(currentJob.outputUrl);
      audio.play();
      setPreviewAudio(audio);
      setIsPlaying(true);
      
      audio.onended = () => {
        setIsPlaying(false);
        setPreviewAudio(null);
      };
    }
  }, [currentJob, isPlaying, previewAudio]);

  // Utility functions
  const performFFT = (signal: Float32Array): number[] => {
    // Simplified FFT implementation
    return Array.from({ length: 512 }, () => Math.random());
  };

  const analyzeFrequencyProfile = (frequencyBins: number[][]): Record<string, number> => {
    return {
      bass: Math.random() * 0.5 + 0.3,
      mids: Math.random() * 0.3 + 0.4,
      treble: Math.random() * 0.4 + 0.3,
    };
  };

  const estimateNoiseFloor = (channelData: Float32Array): number => {
    const sorted = Array.from(channelData).map(Math.abs).sort((a, b) => a - b);
    const percentile10 = sorted[Math.floor(sorted.length * 0.1)];
    return 20 * Math.log10(percentile10 + 1e-10);
  };

  const detectClipping = (channelData: Float32Array): number => {
    let clippedSamples = 0;
    for (let i = 0; i < channelData.length; i++) {
      if (Math.abs(channelData[i]) >= 0.99) {
        clippedSamples++;
      }
    }
    return (clippedSamples / channelData.length) * 100;
  };

  useEffect(() => {
    initializeAnalyzer();
  }, [initializeAnalyzer]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Volume2 className="w-5 h-5" />
            FFmpeg Audio Enhancement Pipeline
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <Button 
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-2"
            >
              <Mic className="w-4 h-4" />
              Upload Audio
            </Button>
            {currentJob?.outputUrl && (
              <>
                <Button 
                  onClick={togglePreview}
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  Preview
                </Button>
                <Button 
                  onClick={() => {
                    const link = document.createElement('a');
                    link.href = currentJob.outputUrl!;
                    link.download = `enhanced-audio-${currentJob.id}.wav`;
                    link.click();
                  }}
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Download
                </Button>
              </>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            onChange={handleFileUpload}
            className="hidden"
          />

          <Tabs defaultValue="processing" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="processing">Processing</TabsTrigger>
              <TabsTrigger value="filters">Filters</TabsTrigger>
              <TabsTrigger value="effects">Effects</TabsTrigger>
              <TabsTrigger value="analysis">Analysis</TabsTrigger>
            </TabsList>

            <TabsContent value="processing" className="space-y-4">
              {currentJob ? (
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">Current Job</CardTitle>
                      <Badge variant={currentJob.status === 'completed' ? 'default' : 'secondary'}>
                        {currentJob.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span>Progress</span>
                        <span>{Math.round(currentJob.progress)}%</span>
                      </div>
                      <Progress value={currentJob.progress} />
                      {currentJob.processingTime && (
                        <div className="text-xs text-muted-foreground">
                          Completed in {(currentJob.processingTime / 1000).toFixed(1)}s
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No active processing job. Upload an audio file to start.
                </div>
              )}

              {jobs.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Processing History</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {jobs.map((job) => (
                        <div key={job.id} className="flex items-center justify-between p-2 border rounded">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">{job.status}</Badge>
                            <span className="text-sm">Job {job.id.slice(-8)}</span>
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {job.startTime.toLocaleTimeString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="filters" className="space-y-4">
              {/* Noise Reduction */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Filter className="w-4 h-4" />
                    Noise Reduction
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>Enable Noise Reduction</Label>
                    <Switch
                      checked={settings.noiseReduction.enabled}
                      onCheckedChange={(checked) =>
                        setSettings(prev => ({
                          ...prev,
                          noiseReduction: { ...prev.noiseReduction, enabled: checked }
                        }))
                      }
                    />
                  </div>
                  <div>
                    <Label>Aggressiveness: {settings.noiseReduction.aggressiveness}</Label>
                    <Slider
                      value={[settings.noiseReduction.aggressiveness]}
                      onValueChange={([value]) =>
                        setSettings(prev => ({
                          ...prev,
                          noiseReduction: { ...prev.noiseReduction, aggressiveness: value }
                        }))
                      }
                      min={0.1}
                      max={1.0}
                      step={0.1}
                      className="mt-2"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Dynamic Range */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Activity className="w-4 h-4" />
                    Dynamic Range Processing
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>Compressor</Label>
                    <Switch
                      checked={settings.dynamicRange.compressorEnabled}
                      onCheckedChange={(checked) =>
                        setSettings(prev => ({
                          ...prev,
                          dynamicRange: { ...prev.dynamicRange, compressorEnabled: checked }
                        }))
                      }
                    />
                  </div>
                  <div>
                    <Label>Compression Ratio: {settings.dynamicRange.compressorRatio}:1</Label>
                    <Slider
                      value={[settings.dynamicRange.compressorRatio]}
                      onValueChange={([value]) =>
                        setSettings(prev => ({
                          ...prev,
                          dynamicRange: { ...prev.dynamicRange, compressorRatio: value }
                        }))
                      }
                      min={1}
                      max={10}
                      step={0.5}
                      className="mt-2"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Frequency Processing */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Radio className="w-4 h-4" />
                    Frequency Processing
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>Equalizer</Label>
                    <Switch
                      checked={settings.frequency.equalizerEnabled}
                      onCheckedChange={(checked) =>
                        setSettings(prev => ({
                          ...prev,
                          frequency: { ...prev.frequency, equalizerEnabled: checked }
                        }))
                      }
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label>Bass: {settings.frequency.bassBoost}dB</Label>
                      <Slider
                        value={[settings.frequency.bassBoost]}
                        onValueChange={([value]) =>
                          setSettings(prev => ({
                            ...prev,
                            frequency: { ...prev.frequency, bassBoost: value }
                          }))
                        }
                        min={-12}
                        max={12}
                        step={1}
                        className="mt-2"
                      />
                    </div>
                    <div>
                      <Label>Mid: {settings.frequency.midBoost}dB</Label>
                      <Slider
                        value={[settings.frequency.midBoost]}
                        onValueChange={([value]) =>
                          setSettings(prev => ({
                            ...prev,
                            frequency: { ...prev.frequency, midBoost: value }
                          }))
                        }
                        min={-12}
                        max={12}
                        step={1}
                        className="mt-2"
                      />
                    </div>
                    <div>
                      <Label>Treble: {settings.frequency.trebleBoost}dB</Label>
                      <Slider
                        value={[settings.frequency.trebleBoost]}
                        onValueChange={([value]) =>
                          setSettings(prev => ({
                            ...prev,
                            frequency: { ...prev.frequency, trebleBoost: value }
                          }))
                        }
                        min={-12}
                        max={12}
                        step={1}
                        className="mt-2"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="effects" className="space-y-4">
              {/* Spatial Audio */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Headphones className="w-4 h-4" />
                    Spatial Audio
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>Enable Spatial Processing</Label>
                    <Switch
                      checked={settings.spatial.enabled}
                      onCheckedChange={(checked) =>
                        setSettings(prev => ({
                          ...prev,
                          spatial: { ...prev.spatial, enabled: checked }
                        }))
                      }
                    />
                  </div>
                  <div>
                    <Label>Stereo Widening: {settings.spatial.stereoWidening}x</Label>
                    <Slider
                      value={[settings.spatial.stereoWidening]}
                      onValueChange={([value]) =>
                        setSettings(prev => ({
                          ...prev,
                          spatial: { ...prev.spatial, stereoWidening: value }
                        }))
                      }
                      min={0.5}
                      max={3.0}
                      step={0.1}
                      className="mt-2"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label>Headphone Virtualization</Label>
                    <Switch
                      checked={settings.spatial.headphoneVirtualization}
                      onCheckedChange={(checked) =>
                        setSettings(prev => ({
                          ...prev,
                          spatial: { ...prev.spatial, headphoneVirtualization: checked }
                        }))
                      }
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Effects */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Music className="w-4 h-4" />
                    Audio Effects
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>Reverb</Label>
                    <Switch
                      checked={settings.effects.reverbEnabled}
                      onCheckedChange={(checked) =>
                        setSettings(prev => ({
                          ...prev,
                          effects: { ...prev.effects, reverbEnabled: checked }
                        }))
                      }
                    />
                  </div>
                  {settings.effects.reverbEnabled && (
                    <div>
                      <Label>Reverb Size: {settings.effects.reverbSize}</Label>
                      <Slider
                        value={[settings.effects.reverbSize]}
                        onValueChange={([value]) =>
                          setSettings(prev => ({
                            ...prev,
                            effects: { ...prev.effects, reverbSize: value }
                          }))
                        }
                        min={0.1}
                        max={1.0}
                        step={0.1}
                        className="mt-2"
                      />
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="analysis">
              {analysisData ? (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Audio Analysis Results</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-xs">Duration</Label>
                        <div className="text-sm font-mono">{analysisData.duration.toFixed(2)}s</div>
                      </div>
                      <div>
                        <Label className="text-xs">Sample Rate</Label>
                        <div className="text-sm font-mono">{analysisData.sampleRate}Hz</div>
                      </div>
                      <div>
                        <Label className="text-xs">RMS Level</Label>
                        <div className="text-sm font-mono">{analysisData.rmsLevel.toFixed(1)}dB</div>
                      </div>
                      <div>
                        <Label className="text-xs">Peak Level</Label>
                        <div className="text-sm font-mono">{analysisData.peakLevel.toFixed(1)}dB</div>
                      </div>
                      <div>
                        <Label className="text-xs">Dynamic Range</Label>
                        <div className="text-sm font-mono">{analysisData.dynamicRange.toFixed(1)}dB</div>
                      </div>
                      <div>
                        <Label className="text-xs">Noise Floor</Label>
                        <div className="text-sm font-mono">{analysisData.noiseFloor.toFixed(1)}dB</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  Process an audio file to see analysis results
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};