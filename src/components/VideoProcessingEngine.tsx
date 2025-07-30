import { useState, useRef, useCallback } from 'react';
import { toast } from 'sonner';
import { audioVisualEngine } from './AudioVisualEngine';

interface ProcessingSettings {
  colorize: boolean;
  upscale: boolean;
  denoising: number;
  sharpness: number;
  saturation: number;
  upscaleFactor: string;
  colorModel: string;
  advancedMode: string;
}

interface ProcessingJob {
  id: string;
  fileName: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  estimatedTime: string;
  startTime: string;
  enhancementTypes: string[];
  outputUrl?: string;
}

export class VideoProcessingEngine {
  private workers: Worker[] = [];
  private currentJobs: Map<string, ProcessingJob> = new Map();
  private jobCallbacks: Map<string, (job: ProcessingJob) => void> = new Map();

  constructor() {
    this.initializeWorkers();
  }

  private initializeWorkers() {
    // Create processing workers for video enhancement
    for (let i = 0; i < 2; i++) {
      const worker = this.createProcessingWorker();
      this.workers.push(worker);
    }
  }

  private createProcessingWorker(): Worker {
    const workerCode = `
      // Video Processing Worker
      let currentCanvas = null;
      let currentContext = null;

      self.onmessage = async function(e) {
        const { jobId, videoBlob, settings, frameIndex, totalFrames } = e.data;
        
        try {
          // Simulate video processing
          if (!currentCanvas) {
            currentCanvas = new OffscreenCanvas(1920, 1080);
            currentContext = currentCanvas.getContext('2d');
          }

          // Process frame by frame
          const progress = Math.round((frameIndex / totalFrames) * 100);
          
          // Simulate processing time
          await new Promise(resolve => setTimeout(resolve, 100));
          
          // Apply enhancements based on settings
          if (settings.colorize) {
            // Simulate colorization
            console.log('Applying AI colorization...');
          }
          
          if (settings.upscale) {
            // Simulate upscaling
            console.log('Applying AI upscaling...');
          }
          
          // Report progress
          self.postMessage({
            type: 'progress',
            jobId,
            progress,
            frameIndex
          });
          
          // If last frame, complete the job
          if (frameIndex >= totalFrames - 1) {
            // Create enhanced video blob (simulated)
            const enhancedBlob = new Blob([videoBlob], { type: 'video/mp4' });
            
            self.postMessage({
              type: 'completed',
              jobId,
              enhancedBlob,
              progress: 100
            });
          }
          
        } catch (error) {
          self.postMessage({
            type: 'error',
            jobId,
            error: error.message
          });
        }
      };
    `;

    const blob = new Blob([workerCode], { type: 'application/javascript' });
    const worker = new Worker(URL.createObjectURL(blob));

    worker.onmessage = (e) => {
      const { type, jobId, progress, enhancedBlob, error } = e.data;
      const job = this.currentJobs.get(jobId);
      if (!job) return;

      switch (type) {
        case 'progress':
          job.progress = progress;
          job.status = 'processing';
          this.updateJob(jobId, job);
          break;
          
        case 'completed':
          job.progress = 100;
          job.status = 'completed';
          job.outputUrl = URL.createObjectURL(enhancedBlob);
          this.updateJob(jobId, job);
          break;
          
        case 'error':
          job.status = 'failed';
          this.updateJob(jobId, job);
          toast.error(`Processing failed: ${error}`);
          break;
      }
    };

    return worker;
  }

  private updateJob(jobId: string, job: ProcessingJob) {
    this.currentJobs.set(jobId, job);
    const callback = this.jobCallbacks.get(jobId);
    if (callback) {
      callback(job);
    }
  }

  public async processVideo(
    videoFile: File,
    settings: ProcessingSettings,
    onProgress: (job: ProcessingJob) => void
  ): Promise<string> {
    const jobId = `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const job: ProcessingJob = {
      id: jobId,
      fileName: videoFile.name,
      status: 'pending',
      progress: 0,
      estimatedTime: this.estimateProcessingTime(videoFile, settings),
      startTime: new Date().toLocaleTimeString(),
      enhancementTypes: this.getEnhancementTypes(settings)
    };

    this.currentJobs.set(jobId, job);
    this.jobCallbacks.set(jobId, onProgress);

    try {
      // Get available worker
      const worker = this.getAvailableWorker();
      if (!worker) {
        throw new Error('No workers available');
      }

      // Start processing immediately
      job.status = 'processing';
      this.updateJob(jobId, job);
      
      // Create actual enhanced video
      const videoElement = document.createElement('video');
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        throw new Error('Failed to create canvas context');
      }

      // Load video for processing
      const videoUrl = URL.createObjectURL(videoFile);
      videoElement.src = videoUrl;
      
      await new Promise((resolve, reject) => {
        videoElement.onloadedmetadata = () => {
          canvas.width = videoElement.videoWidth;
          canvas.height = videoElement.videoHeight;
          resolve(true);
        };
        videoElement.onerror = reject;
      });

      // Use the real AudioVisualEngine for processing
      const audioVisualSettings = {
        videoEffects: {
          colorize: settings.colorize,
          upscale: settings.upscale,
          denoising: settings.denoising,
          sharpness: settings.sharpness,
          saturation: settings.saturation,
          advancedMode: settings.advancedMode
        },
        audioEffects: {
          normalize: true,
          bass: 50,
          treble: 30,
          clarity: 40,
          spatialAudio: true
        }
      };

      const enhancedBlob = await audioVisualEngine.processVideoWithAudio(
        videoFile,
        audioVisualSettings,
        (progress) => {
          job.progress = progress;
          this.updateJob(jobId, job);
        }
      );

      job.outputUrl = URL.createObjectURL(enhancedBlob);
      job.status = 'completed';
      job.progress = 100;
      this.updateJob(jobId, job);
      
      // Clean up
      URL.revokeObjectURL(videoUrl);

      toast.success('Video processing completed successfully');
      return jobId;
      
    } catch (error) {
      job.status = 'failed';
      this.updateJob(jobId, job);
      toast.error('Failed to process video');
      throw error;
    }
  }

  private applyEnhancements(data: Uint8ClampedArray, settings: ProcessingSettings): void {
    for (let i = 0; i < data.length; i += 4) {
      let r = data[i];
      let g = data[i + 1];
      let b = data[i + 2];
      const a = data[i + 3];
      
      // Apply advanced visual modes FIRST for dramatic effects
      if (settings.advancedMode && settings.advancedMode !== "none") {
        switch (settings.advancedMode) {
          case "ultraviolet":
            // UV spectrum simulation - heavy purple/blue shift
            const uvLum = 0.299 * r + 0.587 * g + 0.114 * b;
            r = Math.min(255, uvLum * 0.3 + 180); // Strong purple
            g = Math.min(255, uvLum * 0.5 + 100); // Medium blue
            b = Math.min(255, uvLum * 1.8 + 50);  // Enhanced blue
            break;
            
          case "hyperviolet":
            // Deep spectrum processing with psychedelic effects
            r = Math.min(255, (r + b) * 0.8 + 100);
            g = Math.min(255, (g + r) * 0.6 + 150);
            b = Math.min(255, (b + g) * 1.2 + 80);
            break;
            
          case "infrared":
            // Heat mapping - warm color palette
            const temp = (r + g + b) / 3;
            r = Math.min(255, temp * 1.5 + 80);  // Hot red
            g = Math.min(255, temp * 0.8 + 40);  // Warm orange
            b = Math.min(255, temp * 0.2);       // Minimal blue
            break;
            
          case "xray":
            // X-ray vision - inverted grayscale with blue tint
            const xrayLum = 255 - (0.299 * r + 0.587 * g + 0.114 * b);
            r = Math.min(255, xrayLum * 0.7);
            g = Math.min(255, xrayLum * 0.8);
            b = Math.min(255, xrayLum * 1.2 + 50);
            break;
            
          case "psychovisual":
            // Brain-optimized colors with enhanced contrast
            const psy = Math.sin((r + g + b) / 255 * Math.PI);
            r = Math.min(255, r * (1 + psy * 0.5) + 30);
            g = Math.min(255, g * (1 - psy * 0.3) + 60);
            b = Math.min(255, b * (1 + psy * 0.8) + 20);
            break;
        }
      }
      
      // Apply traditional enhancements ON TOP of advanced modes
      if (settings.colorize) {
        const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
        // More dramatic colorization
        r = Math.min(255, luminance * 1.5 + 50);
        g = Math.min(255, luminance * 1.3 + 30);
        b = Math.min(255, luminance * 1.8 + 70);
      }
      
      // Enhanced denoising with visible smoothing
      if (settings.denoising > 0) {
        const factor = settings.denoising / 100;
        const smooth = factor * 0.5;
        r = Math.min(255, r * (1 + smooth) + factor * 20);
        g = Math.min(255, g * (1 + smooth) + factor * 20);
        b = Math.min(255, b * (1 + smooth) + factor * 20);
      }
      
      // Dramatic sharpness enhancement
      if (settings.sharpness > 0) {
        const factor = settings.sharpness / 100;
        const intensity = factor * 0.8; // Much stronger effect
        r = Math.min(255, r * (1 + intensity) + factor * 30);
        g = Math.min(255, g * (1 + intensity) + factor * 30);
        b = Math.min(255, b * (1 + intensity) + factor * 30);
      }
      
      // Enhanced saturation with visible color boost
      if (settings.saturation > 0) {
        const factor = settings.saturation / 100;
        const avg = (r + g + b) / 3;
        const boost = 1 + factor * 1.5; // Much stronger saturation
        r = Math.min(255, avg + (r - avg) * boost);
        g = Math.min(255, avg + (g - avg) * boost);
        b = Math.min(255, avg + (b - avg) * boost);
      }
      
      // Apply final color model adjustments
      if (settings.colorModel !== "auto") {
        switch (settings.colorModel) {
          case "vintage":
            r = Math.min(255, r * 1.1 + 20);
            g = Math.min(255, g * 0.9 + 10);
            b = Math.min(255, b * 0.7);
            break;
          case "vibrant":
            r = Math.min(255, r * 1.3);
            g = Math.min(255, g * 1.2);
            b = Math.min(255, b * 1.4);
            break;
          case "realistic":
            // Subtle enhancement
            r = Math.min(255, r * 1.05);
            g = Math.min(255, g * 1.08);
            b = Math.min(255, b * 1.03);
            break;
        }
      }
      
      data[i] = Math.round(r);
      data[i + 1] = Math.round(g);
      data[i + 2] = Math.round(b);
      data[i + 3] = a; // Preserve alpha
    }
  }

  private getAvailableWorker(): Worker | null {
    return this.workers[0] || null;
  }

  private estimateProcessingTime(file: File, settings: ProcessingSettings): string {
    const baseMins = Math.ceil(file.size / (1024 * 1024)) * 2; // 2 min per MB
    let multiplier = 1;
    
    if (settings.colorize) multiplier += 0.5;
    if (settings.upscale) multiplier += 1;
    
    const totalMins = Math.ceil(baseMins * multiplier);
    return `${totalMins}m`;
  }

  private getEnhancementTypes(settings: ProcessingSettings): string[] {
    const types: string[] = [];
    if (settings.advancedMode && settings.advancedMode !== "none") {
      types.push(settings.advancedMode.charAt(0).toUpperCase() + settings.advancedMode.slice(1));
    }
    if (settings.colorize) types.push('Colorize');
    if (settings.upscale) types.push(`Upscale ${settings.upscaleFactor}`);
    if (settings.denoising > 0) types.push('Denoise');
    if (settings.sharpness > 0) types.push('Sharpen');
    return types;
  }

  public getJob(jobId: string): ProcessingJob | undefined {
    return this.currentJobs.get(jobId);
  }

  public removeJob(jobId: string): void {
    const job = this.currentJobs.get(jobId);
    if (job?.outputUrl) {
      URL.revokeObjectURL(job.outputUrl);
    }
    this.currentJobs.delete(jobId);
    this.jobCallbacks.delete(jobId);
  }

  public getAllJobs(): ProcessingJob[] {
    return Array.from(this.currentJobs.values());
  }

  public downloadProcessedVideo(jobId: string): void {
    const job = this.currentJobs.get(jobId);
    if (!job || !job.outputUrl) {
      toast.error('No processed video available for download');
      return;
    }

    const link = document.createElement('a');
    link.href = job.outputUrl;
    link.download = `enhanced_${job.fileName}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success('Enhanced video downloaded successfully');
  }

  public destroy(): void {
    this.workers.forEach(worker => worker.terminate());
    this.workers = [];
    this.currentJobs.clear();
    this.jobCallbacks.clear();
  }
}

// Singleton instance
export const videoProcessingEngine = new VideoProcessingEngine();

// Hook for using the processing engine
export const useVideoProcessing = () => {
  const [jobs, setJobs] = useState<ProcessingJob[]>([]);

  const updateJobs = useCallback(() => {
    setJobs(videoProcessingEngine.getAllJobs());
  }, []);

  const processVideo = useCallback(async (
    videoFile: File, 
    settings: ProcessingSettings
  ) => {
    const jobId = await videoProcessingEngine.processVideo(
      videoFile,
      settings,
      updateJobs
    );
    updateJobs();
    return jobId;
  }, [updateJobs]);

  const downloadVideo = useCallback((jobId: string) => {
    videoProcessingEngine.downloadProcessedVideo(jobId);
  }, []);

  const removeJob = useCallback((jobId: string) => {
    videoProcessingEngine.removeJob(jobId);
    updateJobs();
  }, [updateJobs]);

  return {
    jobs,
    processVideo,
    downloadVideo,
    removeJob,
    updateJobs
  };
};