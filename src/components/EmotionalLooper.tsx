import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { 
  Heart, 
  Zap, 
  Pause, 
  Play, 
  Square, 
  RotateCcw,
  Eye,
  Brain,
  Waves,
  Timer,
  Sparkles
} from 'lucide-react';
import { toast } from 'sonner';
import { useEmotionalBeats, EmotionalBeat, EmotionalSettings, LoopPattern } from './EmotionalBeatEngine';

interface EmotionalLooperProps {
  videoElement: HTMLVideoElement | null;
  isActive: boolean;
  onLoopCreated?: (pattern: LoopPattern) => void;
}

export const EmotionalLooper = ({ videoElement, isActive, onLoopCreated }: EmotionalLooperProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLooping, setIsLooping] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [selectedBeats, setSelectedBeats] = useState<Set<number>>(new Set());
  const [loopPreview, setLoopPreview] = useState<string>('');
  const [currentBeatIndex, setCurrentBeatIndex] = useState(0);
  const [currentTimelineIndex, setCurrentTimelineIndex] = useState(0);
  const [loopSpeed, setLoopSpeed] = useState(1);
  const [autoLoop, setAutoLoop] = useState(false);
  const loopIntervalRef = useRef<number>();
  
  const [settings, setSettings] = useState<EmotionalSettings>({
    surgeSensitivity: 70,
    swellDetection: 60,
    pauseThreshold: 40,
    resonanceStretch: 25,
    emotionalSync: true,
    beatMapping: true
  });

  const { 
    beats, 
    isAnalyzing, 
    currentPattern, 
    analyzeVideo, 
    createCustomLoop, 
    engine 
  } = useEmotionalBeats();

  // Auto-analyze when video is ready
  useEffect(() => {
    if (videoElement && isActive && settings.beatMapping && beats.length === 0 && !isAnalyzing) {
      handleAnalyzeBeats();
    }
  }, [videoElement, isActive, settings.beatMapping]);

  const handleAnalyzeBeats = async () => {
    if (!videoElement) {
      toast.error('No video loaded');
      return;
    }

    if (!isActive) {
      toast.error('Please activate the system first');
      return;
    }

    try {
      await analyzeVideo(videoElement, settings, setAnalysisProgress);
      const reliefCount = beats.filter(b => b.type === 'relief_point').length;
      toast.success(`Video analyzed! Found ${reliefCount} relief extension points ready for looping.`);
    } catch (error) {
      console.error('Failed to analyze emotional beats:', error);
    }
  };

  // Enhanced emotional beat looper with multiple timelines
  const startEmotionalLoop = useCallback(() => {
    if (!videoElement || beats.length === 0) return;

    setIsLooping(true);
    let beatIndex = 0;
    let timelineIndex = 0;

    // Create multiple timelines for extended looping
    const reliefPoints = beats.filter(b => b.type === 'relief_point');
    const allBeats = beats.filter(b => b.type !== 'relief_point');
    
    // Create 3 different timeline variations for longer looping
    const timelines = [
      [...reliefPoints, ...allBeats].sort((a, b) => a.timestamp - b.timestamp),
      reliefPoints.map(beat => ({...beat, duration: beat.duration * 1.5})),
      reliefPoints.map(beat => ({...beat, timestamp: beat.timestamp + beat.duration, duration: beat.duration * 2}))
    ].filter(timeline => timeline.length > 0);

    const loopThroughBeats = () => {
      const currentTimeline = timelines[timelineIndex] || beats;
      const currentBeat = currentTimeline[beatIndex];
      if (!currentBeat) return;

      // Jump to the beat timestamp
      videoElement.currentTime = currentBeat.timestamp;
      setCurrentBeatIndex(beatIndex);
      setCurrentTimelineIndex(timelineIndex);

      // Enhanced visual feedback with timeline info
      const beatType = currentBeat.type === 'relief_point' ? 'RELIEF EXTENSION' : currentBeat.type.toUpperCase();
      const emotion = currentBeat.emotion || 'unknown';
      const quality = currentBeat.extensionQuality ? ` - ${currentBeat.extensionQuality}` : '';
      const timelineInfo = timelines.length > 1 ? ` [Timeline ${timelineIndex + 1}/${timelines.length}]` : '';
      setLoopPreview(`${beatType} - ${emotion}${quality} (${Math.round(currentBeat.intensity)}% intensity)${timelineInfo}`);

      // Calculate next beat timing based on beat duration and loop speed
      const duration = (currentBeat.duration * 1000) / loopSpeed;
      
      // Move to next beat
      beatIndex = (beatIndex + 1) % currentTimeline.length;
      
      // When timeline completes, move to next timeline for extended looping
      if (beatIndex === 0) {
        timelineIndex = (timelineIndex + 1) % timelines.length;
      }

      if (isLooping) {
        loopIntervalRef.current = window.setTimeout(loopThroughBeats, duration);
      }
    };

    loopThroughBeats();
  }, [videoElement, beats, loopSpeed, isLooping]);

  const stopEmotionalLoop = useCallback(() => {
    setIsLooping(false);
    if (loopIntervalRef.current) {
      clearTimeout(loopIntervalRef.current);
    }
    setLoopPreview('');
    setCurrentBeatIndex(0);
    setCurrentTimelineIndex(0);
  }, []);

  // Auto-loop functionality
  useEffect(() => {
    if (autoLoop && beats.length > 0 && !isLooping) {
      startEmotionalLoop();
    } else if (!autoLoop && isLooping) {
      stopEmotionalLoop();
    }
  }, [autoLoop, beats.length, startEmotionalLoop, stopEmotionalLoop]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (loopIntervalRef.current) {
        clearTimeout(loopIntervalRef.current);
      }
    };
  }, []);

  const getBeatIcon = (type: EmotionalBeat['type']) => {
    switch (type) {
      case 'surge': return <Zap className="w-4 h-4" />;
      case 'swell': return <Heart className="w-4 h-4" />;
      case 'pause': return <Pause className="w-4 h-4" />;
      case 'relief_point': return <Sparkles className="w-4 h-4" />;
      default: return <Waves className="w-4 h-4" />;
    }
  };

  const getBeatColor = (type: EmotionalBeat['type']) => {
    switch (type) {
      case 'surge': return 'bg-red-500 hover:bg-red-600';
      case 'swell': return 'bg-blue-500 hover:bg-blue-600';
      case 'pause': return 'bg-green-500 hover:bg-green-600';
      case 'relief_point': return 'bg-purple-500 hover:bg-purple-600';
      default: return 'bg-gray-500 hover:bg-gray-600';
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Analysis Status */}
      {isAnalyzing && (
        <Card className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border-blue-500/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="w-5 h-5 text-blue-500 animate-pulse" />
              Analyzing Emotional Beats...
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Progress value={analysisProgress} className="w-full" />
            <p className="text-sm text-muted-foreground mt-2">
              Analyzing whole video for relief extension points and emotional comfort zones
            </p>
          </CardContent>
        </Card>
      )}

      {/* Emotional Looper - Only show after analysis */}
      {beats.length > 0 && (
        <Card className="bg-gradient-to-r from-pink-500/10 to-purple-500/10 border-pink-500/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-500" />
              Relief Extension Point Looper
              <Badge variant="secondary">
                {beats.length} points found
              </Badge>
              {beats.filter(b => b.type === 'relief_point').length > 0 && (
                <Badge variant="outline" className="bg-purple-100 text-purple-700">
                  {beats.filter(b => b.type === 'relief_point').length} relief points
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Loop Controls */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Timer className="w-4 h-4" />
                  Loop Speed: {loopSpeed}x
                </Label>
                <Slider
                  value={[loopSpeed]}
                  onValueChange={([value]) => setLoopSpeed(value)}
                  min={0.1}
                  max={3}
                  step={0.1}
                  className="w-full"
                />
              </div>
              
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <RotateCcw className="w-4 h-4" />
                  Auto Loop
                </Label>
                <Switch
                  checked={autoLoop}
                  onCheckedChange={setAutoLoop}
                />
              </div>
            </div>

            {/* Current Loop Status */}
            {(isLooping || loopPreview) && (
              <div className="p-3 rounded-lg bg-background/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-pink-500" />
                    <span className="text-sm font-medium">Current Loop:</span>
                  </div>
                  <Badge variant={isLooping ? "default" : "secondary"}>
                    Beat {currentBeatIndex + 1} of {beats.length}
                  </Badge>
                  {currentTimelineIndex > 0 && (
                    <Badge variant="outline" className="bg-blue-100 text-blue-700">
                      Timeline {currentTimelineIndex + 1}
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  {loopPreview || 'Ready to loop through emotional beats'}
                </p>
              </div>
            )}

            {/* Manual Loop Controls */}
            <div className="flex gap-2">
              {!isLooping ? (
                <Button
                  onClick={startEmotionalLoop}
                  disabled={beats.length === 0}
                  className="flex-1"
                  variant="default"
                >
                  <Play className="w-4 h-4 mr-2" />
                  Start Emotional Loop
                </Button>
              ) : (
                <Button
                  onClick={stopEmotionalLoop}
                  className="flex-1"
                  variant="destructive"
                >
                  <Square className="w-4 h-4 mr-2" />
                  Stop Loop
                </Button>
              )}
              
              <Button
                onClick={handleAnalyzeBeats}
                disabled={isAnalyzing}
                variant="outline"
              >
                <Brain className="w-4 h-4 mr-2" />
                Re-analyze
              </Button>
            </div>

            {/* Beat Timeline */}
            <div className="space-y-2">
              <Label className="text-sm">Relief Extension Point Timeline</Label>
              <div className="flex gap-1 overflow-x-auto pb-2">
                {beats.map((beat, index) => (
                  <div
                    key={index}
                    className={`flex-shrink-0 w-12 h-12 rounded-lg flex flex-col items-center justify-center text-white text-xs cursor-pointer transition-all ${
                      getBeatColor(beat.type)
                    } ${
                      index === currentBeatIndex ? 'ring-2 ring-white scale-110' : ''
                    }`}
                    title={`${beat.type} at ${formatTime(beat.timestamp)} - ${beat.emotion} (${Math.round(beat.intensity)}%)${beat.extensionQuality ? ` - ${beat.extensionQuality}` : ''}`}
                    onClick={() => {
                      if (videoElement) {
                        videoElement.currentTime = beat.timestamp;
                        setCurrentBeatIndex(index);
                      }
                    }}
                  >
                    {getBeatIcon(beat.type)}
                    <span className="text-xs">{Math.round(beat.intensity)}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Analysis Settings - Only show if no beats found yet */}
      {beats.length === 0 && !isAnalyzing && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="w-5 h-5" />
              Relief Extension Point Analysis Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Analysis Settings */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Zap className="w-4 h-4" />
                  Surge Sensitivity: {settings.surgeSensitivity}%
                </Label>
                <Slider
                  value={[settings.surgeSensitivity]}
                  onValueChange={([value]) => setSettings(prev => ({ ...prev, surgeSensitivity: value }))}
                  max={100}
                  step={5}
                  className="w-full"
                />
              </div>
              
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Heart className="w-4 h-4" />
                  Swell Detection: {settings.swellDetection}%
                </Label>
                <Slider
                  value={[settings.swellDetection]}
                  onValueChange={([value]) => setSettings(prev => ({ ...prev, swellDetection: value }))}
                  max={100}
                  step={5}
                  className="w-full"
                />
              </div>
            </div>

            {/* Analysis Button */}
            <Button 
              onClick={handleAnalyzeBeats}
              disabled={isAnalyzing || !videoElement || !isActive}
              className="w-full"
            >
              <Eye className="w-4 h-4 mr-2" />
              {isAnalyzing ? 'Analyzing Relief Extension Points...' : 'Analyze Video for Relief Points'}
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};