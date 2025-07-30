import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { BarChart, Activity, Eye, Upload, Play } from 'lucide-react';

interface FAVERMetrics {
  overall_quality: number;
  temporal_quality: number;
  spatial_quality: number;
  frame_rate_quality: number;
  motion_quality: number;
  brightness_quality: number;
  contrast_quality: number;
  sharpness: number;
  colorfulness: number;
  naturalness: number;
}

interface FAVERConfig {
  frame_sample_rate: number;
  temporal_window: number;
  spatial_pooling: 'mean' | 'max' | 'adaptive';
  motion_threshold: number;
  enable_bandpass_filter: boolean;
}

interface FAVERQualityAssessmentProps {
  onAssess?: (config: FAVERConfig) => Promise<FAVERMetrics>;
  isProcessing?: boolean;
  progress?: number;
  metrics?: FAVERMetrics;
}

export const FAVERQualityAssessment: React.FC<FAVERQualityAssessmentProps> = ({
  onAssess,
  isProcessing = false,
  progress = 0,
  metrics
}) => {
  const [config, setConfig] = useState<FAVERConfig>({
    frame_sample_rate: 1.0,
    temporal_window: 30,
    spatial_pooling: 'adaptive',
    motion_threshold: 0.1,
    enable_bandpass_filter: true
  });

  const [videoFile, setVideoFile] = useState<File | null>(null);

  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setVideoFile(file);
    }
  }, []);

  const handleAssess = useCallback(async () => {
    if (onAssess && videoFile) {
      await onAssess(config);
    }
  }, [onAssess, config, videoFile]);

  // Simulated FAVER quality assessment algorithm
  const simulateFAVERAssessment = useCallback((videoFrames: ImageData[]): FAVERMetrics => {
    // This would integrate with the actual FAVER model
    // Implementing core quality assessment structure
    
    let spatial_scores: number[] = [];
    let temporal_scores: number[] = [];
    let motion_scores: number[] = [];
    
    // Process frames for spatial quality
    videoFrames.forEach((frame, index) => {
      // Spatial quality assessment
      const spatial_score = calculateSpatialQuality(frame);
      spatial_scores.push(spatial_score);
      
      // Temporal quality assessment
      if (index > 0) {
        const temporal_score = calculateTemporalQuality(videoFrames[index - 1], frame);
        temporal_scores.push(temporal_score);
      }
      
      // Motion quality assessment
      if (index > 0) {
        const motion_score = calculateMotionQuality(videoFrames[index - 1], frame);
        motion_scores.push(motion_score);
      }
    });
    
    // Apply temporal band-pass filtering if enabled
    if (config.enable_bandpass_filter) {
      temporal_scores = applyBandpassFilter(temporal_scores);
    }
    
    // Aggregate scores using spatial pooling
    const spatial_quality = aggregateScores(spatial_scores, config.spatial_pooling);
    const temporal_quality = aggregateScores(temporal_scores, config.spatial_pooling);
    const motion_quality = aggregateScores(motion_scores, config.spatial_pooling);
    
    // Calculate additional metrics
    const brightness_quality = calculateBrightnessQuality(videoFrames);
    const contrast_quality = calculateContrastQuality(videoFrames);
    const sharpness = calculateSharpness(videoFrames);
    const colorfulness = calculateColorfulness(videoFrames);
    const naturalness = calculateNaturalness(videoFrames);
    
    // Frame rate quality (simulated based on temporal consistency)
    const frame_rate_quality = Math.max(0, 1 - (temporal_scores.reduce((a, b) => a + Math.abs(b - 0.5), 0) / temporal_scores.length));
    
    // Overall quality score (FAVER weighted combination)
    const overall_quality = (
      spatial_quality * 0.3 +
      temporal_quality * 0.25 +
      motion_quality * 0.2 +
      frame_rate_quality * 0.15 +
      brightness_quality * 0.1
    );
    
    return {
      overall_quality,
      temporal_quality,
      spatial_quality,
      frame_rate_quality,
      motion_quality,
      brightness_quality,
      contrast_quality,
      sharpness,
      colorfulness,
      naturalness
    };
  }, [config]);

  const calculateSpatialQuality = (frame: ImageData): number => {
    // Calculate spatial quality using natural scene statistics
    let mean = 0;
    let variance = 0;
    
    for (let i = 0; i < frame.data.length; i += 4) {
      const luminance = 0.299 * frame.data[i] + 0.587 * frame.data[i + 1] + 0.114 * frame.data[i + 2];
      mean += luminance;
    }
    mean /= (frame.data.length / 4);
    
    for (let i = 0; i < frame.data.length; i += 4) {
      const luminance = 0.299 * frame.data[i] + 0.587 * frame.data[i + 1] + 0.114 * frame.data[i + 2];
      variance += Math.pow(luminance - mean, 2);
    }
    variance /= (frame.data.length / 4);
    
    // Simplified BRISQUE-like quality measure
    const quality = Math.exp(-variance / 10000);
    return Math.max(0, Math.min(1, quality));
  };

  const calculateTemporalQuality = (frame1: ImageData, frame2: ImageData): number => {
    let diff_sum = 0;
    
    for (let i = 0; i < frame1.data.length; i += 4) {
      const lum1 = 0.299 * frame1.data[i] + 0.587 * frame1.data[i + 1] + 0.114 * frame1.data[i + 2];
      const lum2 = 0.299 * frame2.data[i] + 0.587 * frame2.data[i + 1] + 0.114 * frame2.data[i + 2];
      diff_sum += Math.abs(lum1 - lum2);
    }
    
    const avg_diff = diff_sum / (frame1.data.length / 4);
    return Math.exp(-avg_diff / 50); // Normalized temporal consistency
  };

  const calculateMotionQuality = (frame1: ImageData, frame2: ImageData): number => {
    // Simple optical flow estimation for motion quality
    let motion_magnitude = 0;
    
    for (let i = 0; i < frame1.data.length; i += 4) {
      const lum1 = 0.299 * frame1.data[i] + 0.587 * frame1.data[i + 1] + 0.114 * frame1.data[i + 2];
      const lum2 = 0.299 * frame2.data[i] + 0.587 * frame2.data[i + 1] + 0.114 * frame2.data[i + 2];
      motion_magnitude += Math.abs(lum1 - lum2);
    }
    
    motion_magnitude /= (frame1.data.length / 4);
    
    // Quality degrades with excessive motion
    return Math.exp(-motion_magnitude / 30);
  };

  const calculateBrightnessQuality = (frames: ImageData[]): number => {
    let brightness_scores: number[] = [];
    
    frames.forEach(frame => {
      let sum = 0;
      for (let i = 0; i < frame.data.length; i += 4) {
        const luminance = 0.299 * frame.data[i] + 0.587 * frame.data[i + 1] + 0.114 * frame.data[i + 2];
        sum += luminance;
      }
      const avg_brightness = sum / (frame.data.length / 4);
      
      // Optimal brightness around 128
      const brightness_score = 1 - Math.abs(avg_brightness - 128) / 128;
      brightness_scores.push(Math.max(0, brightness_score));
    });
    
    return brightness_scores.reduce((a, b) => a + b, 0) / brightness_scores.length;
  };

  const calculateContrastQuality = (frames: ImageData[]): number => {
    // Calculate contrast using standard deviation
    let contrast_scores: number[] = [];
    
    frames.forEach(frame => {
      let mean = 0;
      for (let i = 0; i < frame.data.length; i += 4) {
        const luminance = 0.299 * frame.data[i] + 0.587 * frame.data[i + 1] + 0.114 * frame.data[i + 2];
        mean += luminance;
      }
      mean /= (frame.data.length / 4);
      
      let variance = 0;
      for (let i = 0; i < frame.data.length; i += 4) {
        const luminance = 0.299 * frame.data[i] + 0.587 * frame.data[i + 1] + 0.114 * frame.data[i + 2];
        variance += Math.pow(luminance - mean, 2);
      }
      const std_dev = Math.sqrt(variance / (frame.data.length / 4));
      
      // Normalize contrast score
      const contrast_score = Math.min(1, std_dev / 64);
      contrast_scores.push(contrast_score);
    });
    
    return contrast_scores.reduce((a, b) => a + b, 0) / contrast_scores.length;
  };

  const calculateSharpness = (frames: ImageData[]): number => {
    // Simplified sharpness using gradients
    let sharpness_scores: number[] = [];
    
    frames.forEach(frame => {
      let gradient_sum = 0;
      const width = frame.width;
      
      for (let y = 1; y < frame.height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
          const i = (y * width + x) * 4;
          const lum = 0.299 * frame.data[i] + 0.587 * frame.data[i + 1] + 0.114 * frame.data[i + 2];
          
          const left = 0.299 * frame.data[i - 4] + 0.587 * frame.data[i - 3] + 0.114 * frame.data[i - 2];
          const right = 0.299 * frame.data[i + 4] + 0.587 * frame.data[i + 5] + 0.114 * frame.data[i + 6];
          
          const gradient = Math.abs(right - left);
          gradient_sum += gradient;
        }
      }
      
      const avg_gradient = gradient_sum / ((frame.height - 2) * (width - 2));
      sharpness_scores.push(Math.min(1, avg_gradient / 50));
    });
    
    return sharpness_scores.reduce((a, b) => a + b, 0) / sharpness_scores.length;
  };

  const calculateColorfulness = (frames: ImageData[]): number => {
    // Calculate colorfulness metric
    let colorfulness_scores: number[] = [];
    
    frames.forEach(frame => {
      let rg_variance = 0, by_variance = 0;
      let rg_mean = 0, by_mean = 0;
      
      for (let i = 0; i < frame.data.length; i += 4) {
        const r = frame.data[i];
        const g = frame.data[i + 1];
        const b = frame.data[i + 2];
        
        const rg = r - g;
        const by = 0.5 * (r + g) - b;
        
        rg_mean += rg;
        by_mean += by;
      }
      
      const pixel_count = frame.data.length / 4;
      rg_mean /= pixel_count;
      by_mean /= pixel_count;
      
      for (let i = 0; i < frame.data.length; i += 4) {
        const r = frame.data[i];
        const g = frame.data[i + 1];
        const b = frame.data[i + 2];
        
        const rg = r - g;
        const by = 0.5 * (r + g) - b;
        
        rg_variance += Math.pow(rg - rg_mean, 2);
        by_variance += Math.pow(by - by_mean, 2);
      }
      
      const rg_std = Math.sqrt(rg_variance / pixel_count);
      const by_std = Math.sqrt(by_variance / pixel_count);
      
      const colorfulness = rg_std + by_std;
      colorfulness_scores.push(Math.min(1, colorfulness / 100));
    });
    
    return colorfulness_scores.reduce((a, b) => a + b, 0) / colorfulness_scores.length;
  };

  const calculateNaturalness = (frames: ImageData[]): number => {
    // Simplified naturalness metric based on color distribution
    return 0.8; // Placeholder - would use trained naturalness model
  };

  const applyBandpassFilter = (scores: number[]): number[] => {
    // Simple bandpass filter for temporal frequencies
    if (scores.length < 3) return scores;
    
    const filtered: number[] = [];
    for (let i = 1; i < scores.length - 1; i++) {
      const filtered_value = 0.25 * scores[i - 1] + 0.5 * scores[i] + 0.25 * scores[i + 1];
      filtered.push(filtered_value);
    }
    
    return filtered;
  };

  const aggregateScores = (scores: number[], pooling: string): number => {
    if (scores.length === 0) return 0;
    
    switch (pooling) {
      case 'mean':
        return scores.reduce((a, b) => a + b, 0) / scores.length;
      case 'max':
        return Math.max(...scores);
      case 'adaptive':
        // Weighted combination of mean and percentile
        const sorted = [...scores].sort((a, b) => a - b);
        const p10 = sorted[Math.floor(sorted.length * 0.1)];
        const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
        return 0.7 * mean + 0.3 * p10;
      default:
        return scores.reduce((a, b) => a + b, 0) / scores.length;
    }
  };

  const getQualityColor = (score: number): string => {
    if (score >= 0.8) return 'text-green-600';
    if (score >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getQualityLabel = (score: number): string => {
    if (score >= 0.8) return 'Excellent';
    if (score >= 0.6) return 'Good';
    if (score >= 0.4) return 'Fair';
    return 'Poor';
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart className="h-5 w-5" />
          FAVER Video Quality Assessment
          <Badge variant="secondary">No-Reference</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* File Upload */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Video Input</label>
          <div className="flex items-center gap-2">
            <input
              type="file"
              accept="video/*"
              onChange={handleFileChange}
              className="hidden"
              id="video-upload"
            />
            <label
              htmlFor="video-upload"
              className="flex items-center gap-2 px-4 py-2 border rounded-md cursor-pointer hover:bg-gray-50"
            >
              <Upload className="h-4 w-4" />
              {videoFile ? videoFile.name : 'Select Video for Assessment'}
            </label>
          </div>
        </div>

        {/* Quality Metrics Display */}
        {metrics && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 border rounded-md">
                <div className="text-sm font-medium">Overall Quality</div>
                <div className={`text-2xl font-bold ${getQualityColor(metrics.overall_quality)}`}>
                  {(metrics.overall_quality * 100).toFixed(1)}
                </div>
                <div className="text-xs text-gray-500">
                  {getQualityLabel(metrics.overall_quality)}
                </div>
              </div>
              <div className="p-3 border rounded-md">
                <div className="text-sm font-medium">Frame Rate Quality</div>
                <div className={`text-2xl font-bold ${getQualityColor(metrics.frame_rate_quality)}`}>
                  {(metrics.frame_rate_quality * 100).toFixed(1)}
                </div>
                <div className="text-xs text-gray-500">
                  Temporal stability
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="p-2 border rounded-md text-center">
                <div className="text-xs font-medium">Spatial</div>
                <div className={`text-lg font-bold ${getQualityColor(metrics.spatial_quality)}`}>
                  {(metrics.spatial_quality * 100).toFixed(0)}
                </div>
              </div>
              <div className="p-2 border rounded-md text-center">
                <div className="text-xs font-medium">Temporal</div>
                <div className={`text-lg font-bold ${getQualityColor(metrics.temporal_quality)}`}>
                  {(metrics.temporal_quality * 100).toFixed(0)}
                </div>
              </div>
              <div className="p-2 border rounded-md text-center">
                <div className="text-xs font-medium">Motion</div>
                <div className={`text-lg font-bold ${getQualityColor(metrics.motion_quality)}`}>
                  {(metrics.motion_quality * 100).toFixed(0)}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2">
              <div className="p-2 border rounded-md text-center">
                <div className="text-xs">Sharpness</div>
                <div className="text-sm font-bold">{(metrics.sharpness * 100).toFixed(0)}</div>
              </div>
              <div className="p-2 border rounded-md text-center">
                <div className="text-xs">Brightness</div>
                <div className="text-sm font-bold">{(metrics.brightness_quality * 100).toFixed(0)}</div>
              </div>
              <div className="p-2 border rounded-md text-center">
                <div className="text-xs">Contrast</div>
                <div className="text-sm font-bold">{(metrics.contrast_quality * 100).toFixed(0)}</div>
              </div>
              <div className="p-2 border rounded-md text-center">
                <div className="text-xs">Color</div>
                <div className="text-sm font-bold">{(metrics.colorfulness * 100).toFixed(0)}</div>
              </div>
            </div>
          </div>
        )}

        {/* Processing */}
        {isProcessing && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm">Analyzing quality...</span>
              <span className="text-sm">{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="w-full" />
          </div>
        )}

        {/* Assess Button */}
        <Button 
          onClick={handleAssess}
          disabled={!videoFile || isProcessing}
          className="w-full"
        >
          {isProcessing ? (
            <>
              <Activity className="h-4 w-4 mr-2 animate-pulse" />
              Analyzing...
            </>
          ) : (
            <>
              <Eye className="h-4 w-4 mr-2" />
              Assess Video Quality
            </>
          )}
        </Button>

        {/* Algorithm Info */}
        <div className="mt-4 p-3 bg-gray-50 rounded-md">
          <div className="text-sm font-medium mb-1">FAVER Algorithm:</div>
          <div className="text-xs text-gray-600 space-y-1">
            <div>• Blind quality prediction for variable frame rate videos</div>
            <div>• Temporal band-pass filtering for frame rate assessment</div>
            <div>• Natural scene statistics for spatial quality</div>
            <div>• Motion-aware temporal quality evaluation</div>
            <div>• Perceptual quality modeling</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};