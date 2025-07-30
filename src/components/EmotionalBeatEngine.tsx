import { useState, useRef, useCallback } from 'react';
import { toast } from 'sonner';

export interface EmotionalBeat {
  timestamp: number;
  type: 'surge' | 'swell' | 'pause' | 'relief_point';
  intensity: number;
  duration: number;
  energy: number;
  emotion?: string;
  reliefPotential?: number;
  extensionQuality?: 'breathe' | 'release' | 'flow' | 'settle';
}

export interface LoopPattern {
  beats: EmotionalBeat[];
  transitions: string[];
  resonanceStretch: number;
  emotional_tempo: number;
  timelines: EmotionalBeat[][];
  totalDuration: number;
}

export interface EmotionalSettings {
  surgeSensitivity: number;
  swellDetection: number;
  pauseThreshold: number;
  resonanceStretch: number;
  emotionalSync: boolean;
  beatMapping: boolean;
}

export class EmotionalBeatEngine {
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private dataArray: Uint8Array | null = null;
  private beats: EmotionalBeat[] = [];
  private isAnalyzing = false;
  private callbacks: Map<string, (beats: EmotionalBeat[]) => void> = new Map();

  constructor() {
    this.initializeAudioAnalysis();
  }

  private async initializeAudioAnalysis() {
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 2048;
      this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);
      console.log('✅ Emotional beat analysis initialized');
    } catch (error) {
      console.error('Failed to initialize emotional beat analysis:', error);
    }
  }

  public async analyzeVideoForBeats(
    videoElement: HTMLVideoElement,
    settings: EmotionalSettings,
    onProgress: (progress: number) => void
  ): Promise<EmotionalBeat[]> {
    if (!this.audioContext || !this.analyser || !this.dataArray) {
      throw new Error('Audio analysis not initialized');
    }

    this.beats = [];
    this.isAnalyzing = true;

    try {
      // Check if video element is already connected to an audio context
      let source: MediaElementAudioSourceNode;
      try {
        source = this.audioContext.createMediaElementSource(videoElement);
        source.connect(this.analyser);
        // Don't connect to destination if already connected elsewhere
      } catch (error: any) {
        if (error.name === 'InvalidStateError') {
          // Video already connected - use different approach
          console.log('📡 Video already connected to audio context, using alternative analysis method');
          return this.analyzeWithoutDirectConnection(videoElement, settings, onProgress);
        }
        throw error;
      }

      // Analyze video in chunks for beat detection
      const duration = videoElement.duration;
      const sampleInterval = 0.1; // Sample every 100ms
      const totalSamples = Math.floor(duration / sampleInterval);
      
      videoElement.currentTime = 0;
      
      for (let i = 0; i < totalSamples && this.isAnalyzing; i++) {
        const currentTime = i * sampleInterval;
        videoElement.currentTime = currentTime;
        
        // Wait for video to seek
        await new Promise(resolve => {
          const checkSeek = () => {
            if (Math.abs(videoElement.currentTime - currentTime) < 0.05) {
              resolve(true);
            } else {
              requestAnimationFrame(checkSeek);
            }
          };
          checkSeek();
        });

        // Analyze audio at this timestamp
        this.analyser.getByteFrequencyData(this.dataArray);
        
        const audioFeatures = this.extractAudioFeatures(this.dataArray);
        const visualFeatures = await this.extractVisualFeatures(videoElement);
        
        // Detect emotional beats
        const beat = this.detectEmotionalBeat(
          currentTime, 
          audioFeatures, 
          visualFeatures, 
          settings
        );
        
        if (beat) {
          this.beats.push(beat);
        }
        
        // Report progress
        const progress = (i / totalSamples) * 100;
        onProgress(progress);
      }

      // Post-process beats for better timing
      this.beats = this.refineBeatTiming(this.beats, settings);
      
      console.log(`✅ Found ${this.beats.length} emotional beats`);
      return this.beats;

    } catch (error) {
      console.error('Beat analysis failed:', error);
      throw error;
    } finally {
      this.isAnalyzing = false;
    }
  }

  // Enhanced analysis method focusing on relief extension points
  private async analyzeWithoutDirectConnection(
    videoElement: HTMLVideoElement,
    settings: EmotionalSettings,
    onProgress: (progress: number) => void
  ): Promise<EmotionalBeat[]> {
    console.log('🎵 Analyzing whole video for relief extension points');
    
    const beats: EmotionalBeat[] = [];
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    if (!ctx) {
      throw new Error('Could not create canvas context for analysis');
    }

    const duration = videoElement.duration;
    const sampleInterval = 0.1; // Sample every 100ms for detailed analysis
    const totalSamples = Math.floor(duration / sampleInterval);
    
    canvas.width = 64; // Small resolution for speed
    canvas.height = 64;
    
    let previousBrightness = 0;
    let previousMotion = 0;
    let previousColorTemp = 0;
    const motionHistory: number[] = [];
    const brightnessHistory: number[] = [];
    
    for (let i = 0; i < totalSamples && this.isAnalyzing; i++) {
      const currentTime = i * sampleInterval;
      videoElement.currentTime = currentTime;
      
      // Wait for video to seek
      await new Promise(resolve => {
        const checkSeek = () => {
          if (Math.abs(videoElement.currentTime - currentTime) < 0.05) {
            resolve(true);
          } else {
            requestAnimationFrame(checkSeek);
          }
        };
        checkSeek();
      });

      // Analyze visual frame for relief extension points
      try {
        ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        
        // Advanced visual analysis for relief points
        let totalBrightness = 0;
        let colorVariance = 0;
        let warmth = 0; // Color temperature indicator
        let softness = 0; // Edge softness indicator
        
        for (let j = 0; j < data.length; j += 4) {
          const r = data[j];
          const g = data[j + 1];
          const b = data[j + 2];
          const brightness = (r + g + b) / 3;
          totalBrightness += brightness;
          colorVariance += Math.abs(r - g) + Math.abs(g - b) + Math.abs(b - r);
          warmth += (r + g * 0.5) - b * 0.3; // Warmer tones suggest comfort
          
          // Calculate edge softness (less contrast = more peaceful)
          if (j > 0) {
            const prevBrightness = (data[j-4] + data[j-3] + data[j-2]) / 3;
            softness += Math.abs(brightness - prevBrightness);
          }
        }
        
        const pixelCount = data.length / 4;
        const avgBrightness = totalBrightness / pixelCount;
        const avgColorVariance = colorVariance / pixelCount;
        const avgWarmth = warmth / pixelCount;
        const avgSoftness = softness / pixelCount;
        
        // Track motion patterns for relief detection
        const brightnessChange = Math.abs(avgBrightness - previousBrightness);
        const motionEnergy = brightnessChange + avgColorVariance * 0.1;
        const motionChange = Math.abs(motionEnergy - previousMotion);
        const colorTempChange = Math.abs(avgWarmth - previousColorTemp);
        
        // Keep history for pattern analysis
        motionHistory.push(motionEnergy);
        brightnessHistory.push(avgBrightness);
        if (motionHistory.length > 10) motionHistory.shift();
        if (brightnessHistory.length > 10) brightnessHistory.shift();
        
        // Calculate relief potential
        const reliefPotential = this.calculateReliefPotential(
          motionHistory, 
          brightnessHistory, 
          avgSoftness, 
          avgWarmth, 
          avgBrightness,
          avgColorVariance
        );
        
        // Detect relief extension points with enhanced criteria
        const reliefPoint = this.detectReliefExtensionPoint(
          currentTime,
          reliefPotential,
          avgBrightness,
          avgSoftness,
          avgWarmth,
          motionEnergy,
          settings
        );
        
        if (reliefPoint) {
          beats.push(reliefPoint);
        }
        
        // Also detect traditional emotional beats for comparison
        const traditionalBeat = this.detectTraditionalBeat(
          currentTime,
          motionChange,
          brightnessChange,
          motionEnergy,
          avgBrightness,
          avgColorVariance,
          settings
        );
        
        if (traditionalBeat && reliefPotential < 30) { // Only add if not already a relief point
          beats.push(traditionalBeat);
        }
        
        previousBrightness = avgBrightness;
        previousMotion = motionEnergy;
        previousColorTemp = avgWarmth;
        
      } catch (error) {
        console.warn('Relief analysis failed at', currentTime, error);
      }
      
      onProgress((i / totalSamples) * 100);
    }
    
    // Create multiple relief extension point timelines
    const reliefPoints = beats.filter(b => b.type === 'relief_point');
    const multipleTimelines = this.createMultipleReliefTimelines(reliefPoints, duration);
    
    console.log(`🌅 Relief extension analysis complete: found ${beats.length} total points`);
    console.log(`🕊️ Found ${reliefPoints.length} relief extension points specifically`);
    console.log(`📅 Created ${multipleTimelines.length} relief timelines for extended looping`);
    
    // Combine all timelines into one beat array for compatibility
    const extendedBeats = [...beats, ...multipleTimelines.flat()];
    return extendedBeats;
  }

  // Calculate relief potential based on visual harmony and peace indicators
  private calculateReliefPotential(
    motionHistory: number[],
    brightnessHistory: number[],
    softness: number,
    warmth: number,
    brightness: number,
    colorVariance: number
  ): number {
    if (motionHistory.length < 3) return 0;
    
    // Check for decreasing motion (calming down)
    const motionTrend = motionHistory.slice(-3).reduce((acc, val, i) => 
      acc + val * (i + 1), 0) / 6; // Weighted average favoring recent
    const avgMotion = motionHistory.reduce((a, b) => a + b, 0) / motionHistory.length;
    const motionStability = 100 - Math.abs(motionTrend - avgMotion);
    
    // Check for brightness stability (not too dark, not too bright)
    const brightnessStability = 100 - Math.abs(brightness - 128); // Optimal around mid-range
    
    // Warmth and softness contribute to relief potential
    const warmthScore = Math.min(100, warmth / 2);
    const softnessScore = Math.max(0, 100 - softness / 2); // Less edge = more peaceful
    const colorHarmony = Math.max(0, 100 - colorVariance / 3); // Less variance = more harmonious
    
    // Combine factors
    const reliefPotential = (
      motionStability * 0.3 +
      brightnessStability * 0.2 +
      warmthScore * 0.2 +
      softnessScore * 0.15 +
      colorHarmony * 0.15
    );
    
    return Math.min(100, reliefPotential);
  }

  // Detect specific relief extension points
  private detectReliefExtensionPoint(
    timestamp: number,
    reliefPotential: number,
    brightness: number,
    softness: number,
    warmth: number,
    motionEnergy: number,
    settings: EmotionalSettings
  ): EmotionalBeat | null {
    // Only consider high relief potential moments
    if (reliefPotential < 60) return null;
    
    let extensionQuality: 'breathe' | 'release' | 'flow' | 'settle' = 'breathe';
    let emotion = 'peace';
    
    // Determine the type of relief extension
    if (motionEnergy < 20 && brightness > 100) {
      extensionQuality = 'breathe';
      emotion = 'serenity';
    } else if (softness > 50 && warmth > 60) {
      extensionQuality = 'release';
      emotion = 'comfort';
    } else if (motionEnergy < 30 && softness > 40) {
      extensionQuality = 'flow';
      emotion = 'harmony';
    } else {
      extensionQuality = 'settle';
      emotion = 'calm';
    }
    
    return {
      timestamp,
      type: 'relief_point',
      intensity: reliefPotential,
      duration: 2.0 + (reliefPotential / 50), // Longer duration for higher potential
      energy: 100 - motionEnergy, // Inverse of motion for relief
      emotion,
      reliefPotential,
      extensionQuality
    };
  }

  // Traditional beat detection for comparison
  private detectTraditionalBeat(
    timestamp: number,
    motionChange: number,
    brightnessChange: number,
    motionEnergy: number,
    brightness: number,
    colorVariance: number,
    settings: EmotionalSettings
  ): EmotionalBeat | null {
    let beatType: 'surge' | 'swell' | 'pause' = 'pause';
    let intensity = 0;
    
    if (motionChange > settings.surgeSensitivity) {
      beatType = 'surge';
      intensity = Math.min(100, motionChange / 10);
    } else if (brightnessChange > settings.swellDetection * 0.5) {
      beatType = 'swell';
      intensity = Math.min(100, brightnessChange / 5);
    } else if (motionEnergy < settings.pauseThreshold) {
      beatType = 'pause';
      intensity = Math.max(10, 50 - motionEnergy);
    }
    
    if (intensity > 25) {
      return {
        timestamp,
        type: beatType,
        intensity,
        duration: 0.5,
        energy: motionEnergy,
        emotion: this.inferEmotionFromVisuals(beatType, intensity, brightness, colorVariance)
      };
    }
    
    return null;
  }

  private inferEmotionFromVisuals(
    beatType: 'surge' | 'swell' | 'pause',
    intensity: number,
    brightness: number,
    colorVariance: number
  ): string {
    if (beatType === 'surge') {
      return intensity > 70 ? 'excitement' : 'energy';
    } else if (beatType === 'swell') {
      return brightness > 150 ? 'joy' : 'anticipation';
    } else {
      return colorVariance < 20 ? 'calm' : 'contemplation';
    }
  }

  private extractAudioFeatures(frequencyData: Uint8Array) {
    const bass = frequencyData.slice(0, 60).reduce((a, b) => a + b, 0) / 60;
    const mid = frequencyData.slice(60, 180).reduce((a, b) => a + b, 0) / 120;
    const treble = frequencyData.slice(180, 255).reduce((a, b) => a + b, 0) / 75;
    const overall = frequencyData.reduce((a, b) => a + b, 0) / frequencyData.length;
    
    return { bass, mid, treble, overall, energy: overall };
  }

  private async extractVisualFeatures(videoElement: HTMLVideoElement) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    if (!ctx) return { brightness: 0, motion: 0, contrast: 0 };
    
    canvas.width = 320; // Small size for speed
    canvas.height = 240;
    
    try {
      ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      
      let brightness = 0;
      let contrast = 0;
      
      // Calculate brightness and basic contrast
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        brightness += lum;
        contrast += Math.abs(lum - 128);
      }
      
      const pixelCount = data.length / 4;
      brightness /= pixelCount;
      contrast /= pixelCount;
      
      return { brightness, motion: 0, contrast };
      
    } catch (error) {
      console.warn('Visual feature extraction failed:', error);
      return { brightness: 0, motion: 0, contrast: 0 };
    }
  }

  private detectEmotionalBeat(
    timestamp: number,
    audioFeatures: any,
    visualFeatures: any,
    settings: EmotionalSettings
  ): EmotionalBeat | null {
    const { bass, overall, energy } = audioFeatures;
    const { brightness, contrast } = visualFeatures;
    
    // Detect surge (energy explosion)
    if (energy > 150 + (settings.surgeSensitivity * 2)) {
      return {
        timestamp,
        type: 'surge',
        intensity: Math.min(100, energy / 2),
        duration: 0.5,
        energy,
        emotion: 'excitement'
      };
    }
    
    // Detect swell (building feeling)
    if (bass > 100 + settings.swellDetection && brightness > 100) {
      return {
        timestamp,
        type: 'swell',
        intensity: Math.min(100, (bass + brightness) / 4),
        duration: 1.0,
        energy: bass,
        emotion: 'anticipation'
      };
    }
    
    // Detect pause (soft moment)
    if (energy < 50 - settings.pauseThreshold && contrast < 30) {
      return {
        timestamp,
        type: 'pause',
        intensity: 20,
        duration: 2.0,
        energy: energy,
        emotion: 'rest'
      };
    }
    
    return null;
  }

  private refineBeatTiming(beats: EmotionalBeat[], settings: EmotionalSettings): EmotionalBeat[] {
    // Remove beats too close together
    const refined: EmotionalBeat[] = [];
    const minGap = 0.2; // Minimum 200ms between beats
    
    beats.forEach(beat => {
      const lastBeat = refined[refined.length - 1];
      if (!lastBeat || beat.timestamp - lastBeat.timestamp > minGap) {
        refined.push(beat);
      } else if (beat.intensity > lastBeat.intensity) {
        // Replace with higher intensity beat
        refined[refined.length - 1] = beat;
      }
    });
    
    // Apply resonance stretching
    return refined.map(beat => ({
      ...beat,
      duration: beat.duration * (1 + settings.resonanceStretch * 0.01)
    }));
  }

  public createLoopPattern(beats: EmotionalBeat[], settings: EmotionalSettings): LoopPattern {
    if (beats.length < 2) {
      throw new Error('Need at least 2 emotional beats to create a loop');
    }

    // Find relief extension points for multiple timelines
    const reliefPoints = beats.filter(b => b.type === 'relief_point');
    const regularBeats = beats.filter(b => b.type !== 'relief_point');
    
    // Create multiple relief timelines for extended looping
    const timelines = this.createMultipleReliefTimelines(reliefPoints);
    
    // Find the most emotional segment including relief points
    const bestBeats = [...reliefPoints, ...regularBeats]
      .sort((a, b) => b.intensity - a.intensity)
      .slice(0, Math.min(8, beats.length)); // Increased for longer loops

    // Create transition pattern
    const transitions = this.createTransitionPattern(bestBeats);
    
    // Calculate total duration across all timelines
    const totalDuration = timelines.reduce((sum, timeline) => 
      sum + timeline.reduce((timelineSum, beat) => timelineSum + beat.duration, 0), 0
    );
    
    return {
      beats: bestBeats,
      transitions,
      resonanceStretch: settings.resonanceStretch,
      emotional_tempo: this.calculateEmotionalTempo(bestBeats),
      timelines,
      totalDuration: totalDuration || bestBeats.reduce((sum, beat) => sum + beat.duration, 0)
    };
  }

  private createTransitionPattern(beats: EmotionalBeat[]): string[] {
    const patterns: string[] = [];
    
    beats.forEach((beat, index) => {
      const nextBeat = beats[(index + 1) % beats.length];
      
      if (beat.type === 'surge' && nextBeat.type === 'swell') {
        patterns.push('fadeThrough');
      } else if (beat.type === 'swell' && nextBeat.type === 'pause') {
        patterns.push('slowMotion');
      } else if (beat.type === 'pause' && nextBeat.type === 'surge') {
        patterns.push('explosiveTransition');
      } else {
        patterns.push('smooth');
      }
    });
    
    return patterns;
  }

  private calculateEmotionalTempo(beats: EmotionalBeat[]): number {
    const avgIntensity = beats.reduce((sum, beat) => sum + beat.intensity, 0) / beats.length;
    return 60 + (avgIntensity * 0.4); // Base 60 BPM + intensity modifier
  }

  public processEmotionalLoop(
    videoElement: HTMLVideoElement,
    pattern: LoopPattern,
    onFrame: (canvas: HTMLCanvasElement) => void
  ): void {
    if (pattern.beats.length === 0) return;

    let currentBeatIndex = 0;
    let loopStartTime = performance.now();
    
    const processLoop = () => {
      const currentBeat = pattern.beats[currentBeatIndex];
      const nextBeat = pattern.beats[(currentBeatIndex + 1) % pattern.beats.length];
      const transition = pattern.transitions[currentBeatIndex];
      
      // Seek to beat timestamp with emotional timing
      const emotionalTime = currentBeat.timestamp + 
        (Math.sin(performance.now() * 0.001) * currentBeat.duration * 0.1);
      
      videoElement.currentTime = emotionalTime;
      
      // Apply emotional visual effects
      const canvas = this.createEmotionalFrame(videoElement, currentBeat, transition);
      onFrame(canvas);
      
      // Check if we should move to next beat
      const beatDuration = currentBeat.duration * (1 + pattern.resonanceStretch * 0.01);
      if (performance.now() - loopStartTime > beatDuration * 1000) {
        currentBeatIndex = (currentBeatIndex + 1) % pattern.beats.length;
        loopStartTime = performance.now();
      }
      
      requestAnimationFrame(processLoop);
    };
    
    processLoop();
  }

  private createEmotionalFrame(
    videoElement: HTMLVideoElement,
    beat: EmotionalBeat,
    transition: string
  ): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    if (!ctx) return canvas;
    
    canvas.width = videoElement.videoWidth || 640;
    canvas.height = videoElement.videoHeight || 480;
    
    // Draw base video frame
    ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
    
    // Apply emotional coloring based on beat type
    ctx.save();
    
    switch (beat.type) {
      case 'surge':
        // Energy explosion effect
        ctx.globalCompositeOperation = 'soft-light';
        const intensity = beat.intensity / 100;
        ctx.fillStyle = `rgba(255, 100, 150, ${intensity * 0.3})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        break;
        
      case 'swell':
        // Building anticipation
        ctx.globalCompositeOperation = 'overlay';
        ctx.fillStyle = `rgba(150, 200, 255, ${beat.intensity * 0.002})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        break;
        
      case 'pause':
        // Soft, contemplative
        ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = `rgba(200, 220, 240, 0.9)`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        break;
    }
    
    ctx.restore();
    
    return canvas;
  }

  public getBeats(): EmotionalBeat[] {
    return [...this.beats];
  }

  public subscribeToBeats(id: string, callback: (beats: EmotionalBeat[]) => void): void {
    this.callbacks.set(id, callback);
  }

  public unsubscribeFromBeats(id: string): void {
    this.callbacks.delete(id);
  }

  // Create multiple relief extension point timelines for longer looping
  private createMultipleReliefTimelines(reliefPoints: EmotionalBeat[], videoDuration?: number): EmotionalBeat[][] {
    if (reliefPoints.length === 0) return [];
    
    const timelines: EmotionalBeat[][] = [];
    const timelineCount = Math.min(5, Math.max(2, Math.floor(reliefPoints.length / 3))); // 2-5 timelines
    
    // Create timeline variations with different durations and intensities
    for (let i = 0; i < timelineCount; i++) {
      const timeline: EmotionalBeat[] = [];
      const timelineMultiplier = 1 + (i * 0.3); // Each timeline gets progressively longer
      
      reliefPoints.forEach((beat, index) => {
        // Create variations of each relief point for this timeline
        const variations = this.createReliefVariations(beat, timelineMultiplier, i);
        timeline.push(...variations);
      });
      
      // Sort by timestamp
      timeline.sort((a, b) => a.timestamp - b.timestamp);
      timelines.push(timeline);
    }
    
    console.log(`📊 Created ${timelines.length} relief timelines with ${timelines.reduce((sum, t) => sum + t.length, 0)} total relief points`);
    return timelines;
  }

  // Create variations of relief points for extended looping
  private createReliefVariations(baseRelief: EmotionalBeat, multiplier: number, timelineIndex: number): EmotionalBeat[] {
    const variations: EmotionalBeat[] = [];
    const baseTimestamp = baseRelief.timestamp;
    
    // Create 2-4 variations per relief point
    const variationCount = 2 + timelineIndex;
    
    for (let i = 0; i < variationCount; i++) {
      const offsetMultiplier = (i + 1) * multiplier;
      const newTimestamp = baseTimestamp + (i * baseRelief.duration * offsetMultiplier);
      
      // Vary the extension quality and intensity for each variation
      const qualities: Array<'breathe' | 'release' | 'flow' | 'settle'> = ['breathe', 'release', 'flow', 'settle'];
      const emotions = ['serenity', 'comfort', 'harmony', 'peace', 'calm', 'bliss'];
      
      const variation: EmotionalBeat = {
        ...baseRelief,
        timestamp: newTimestamp,
        duration: baseRelief.duration * (1 + (i * 0.2)), // Progressively longer
        intensity: Math.max(50, baseRelief.intensity + (i * 5)), // Slightly varied intensity
        extensionQuality: qualities[i % qualities.length],
        emotion: emotions[i % emotions.length],
        reliefPotential: baseRelief.reliefPotential ? baseRelief.reliefPotential + (i * 2) : undefined
      };
      
      variations.push(variation);
    }
    
    return variations;
  }

  public destroy(): void {
    this.isAnalyzing = false;
    if (this.audioContext) {
      this.audioContext.close();
    }
    this.callbacks.clear();
  }
}

// Singleton instance
export const emotionalBeatEngine = new EmotionalBeatEngine();

// React hook for emotional beats
export const useEmotionalBeats = () => {
  const [beats, setBeats] = useState<EmotionalBeat[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentPattern, setCurrentPattern] = useState<LoopPattern | null>(null);

  const analyzeVideo = useCallback(async (
    videoElement: HTMLVideoElement,
    settings: EmotionalSettings,
    onProgress: (progress: number) => void
  ) => {
    setIsAnalyzing(true);
    try {
      const detectedBeats = await emotionalBeatEngine.analyzeVideoForBeats(
        videoElement,
        settings,
        onProgress
      );
      setBeats(detectedBeats);
      
      if (detectedBeats.length > 0) {
        const pattern = emotionalBeatEngine.createLoopPattern(detectedBeats, settings);
        setCurrentPattern(pattern);
        toast.success(`Found ${detectedBeats.length} emotional beats!`);
      }
      
      return detectedBeats;
    } catch (error) {
      toast.error('Failed to analyze emotional beats');
      throw error;
    } finally {
      setIsAnalyzing(false);
    }
  }, []);

  const createCustomLoop = useCallback((selectedBeats: EmotionalBeat[], settings: EmotionalSettings) => {
    const pattern = emotionalBeatEngine.createLoopPattern(selectedBeats, settings);
    setCurrentPattern(pattern);
    return pattern;
  }, []);

  return {
    beats,
    isAnalyzing,
    currentPattern,
    analyzeVideo,
    createCustomLoop,
    engine: emotionalBeatEngine
  };
};