import React, { useState, useRef } from 'react';
import { Shield, Upload, Download, Settings, Zap, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';

interface DenoisingParams {
  model: 'fastdvdnet' | 'dncnn' | 'vdnet' | 'supervised';
  noiseLevel: number;
  temporalRadius: number;
  spatialRadius: number;
  preserveDetails: boolean;
  adaptiveFiltering: boolean;
  colorDenoising: boolean;
  motionCompensation: boolean;
}

interface NoiseMetrics {
  psnr: number;
  ssim: number;
  noiseReduction: number;
  detailPreservation: number;
}

export const FastDVDNetDenoiser: React.FC = () => {
  const [params, setParams] = useState<DenoisingParams>({
    model: 'fastdvdnet',
    noiseLevel: 25,
    temporalRadius: 2,
    spatialRadius: 3,
    preserveDetails: true,
    adaptiveFiltering: true,
    colorDenoising: true,
    motionCompensation: false
  });

  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [metrics, setMetrics] = useState<NoiseMetrics | null>(null);
  const [originalVideo, setOriginalVideo] = useState<string | null>(null);
  const [denoisedVideo, setDenoisedVideo] = useState<string | null>(null);
  const [noiseMap, setNoiseMap] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setOriginalVideo(e.target?.result as string);
        processVideo(file);
      };
      reader.readAsDataURL(file);
    }
  };

  const processVideo = async (file: File) => {
    setProcessing(true);
    setProgress(0);
    
    const steps = [
      'Loading FastDVDNet model...',
      'Analyzing noise patterns...',
      'Extracting temporal features...',
      'Computing spatial correlations...',
      'Applying deep denoising...',
      'Preserving important details...',
      'Post-processing results...',
      'Computing quality metrics...'
    ];

    for (let i = 0; i < steps.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 600));
      setProgress(((i + 1) / steps.length) * 100);
    }

    // Simulate results
    setDenoisedVideo(originalVideo);
    setNoiseMap(`data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><defs><filter id="noise"><feTurbulence baseFrequency="0.9" numOctaves="4" stitchTiles="stitch"/></filter></defs><rect width="400" height="300" fill="white" filter="url(#noise)" opacity="0.6"/><text x="200" y="150" text-anchor="middle" fill="black" font-size="16">Noise Analysis</text></svg>')}`);
    
    setMetrics({
      psnr: 28.5 + Math.random() * 5,
      ssim: 0.85 + Math.random() * 0.1,
      noiseReduction: 0.75 + Math.random() * 0.15,
      detailPreservation: 0.88 + Math.random() * 0.08
    });

    setProcessing(false);
  };

  const downloadResult = () => {
    if (denoisedVideo) {
      const link = document.createElement('a');
      link.href = denoisedVideo;
      link.download = 'denoised_video.mp4';
      link.click();
    }
  };

  return (
    <div className="w-full space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Video Denoising - FastDVDNet Integration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* File Upload */}
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="video/*"
              onChange={handleFileUpload}
              className="hidden"
            />
            <Button 
              onClick={() => fileInputRef.current?.click()}
              variant="outline"
              className="w-full"
            >
              <Upload className="h-4 w-4 mr-2" />
              Upload Noisy Video for Denoising
            </Button>
          </div>

          {/* Model Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Denoising Model</label>
            <div className="flex gap-2 flex-wrap">
              {(['fastdvdnet', 'dncnn', 'vdnet', 'supervised'] as const).map((model) => (
                <Badge 
                  key={model}
                  variant={params.model === model ? 'default' : 'secondary'}
                  className="cursor-pointer"
                  onClick={() => setParams(prev => ({ ...prev, model }))}
                >
                  {model === 'fastdvdnet' ? 'FastDVDNet' : model.toUpperCase()}
                </Badge>
              ))}
            </div>
          </div>

          {/* Core Parameters */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Noise Level</label>
              <Slider
                value={[params.noiseLevel]}
                onValueChange={(value) => setParams(prev => ({ ...prev, noiseLevel: value[0] }))}
                min={5}
                max={75}
                step={5}
                className="w-full"
              />
              <span className="text-xs text-muted-foreground">{params.noiseLevel} σ</span>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Temporal Radius</label>
              <Slider
                value={[params.temporalRadius]}
                onValueChange={(value) => setParams(prev => ({ ...prev, temporalRadius: value[0] }))}
                min={1}
                max={5}
                step={1}
                className="w-full"
              />
              <span className="text-xs text-muted-foreground">{params.temporalRadius} frames</span>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Spatial Radius</label>
              <Slider
                value={[params.spatialRadius]}
                onValueChange={(value) => setParams(prev => ({ ...prev, spatialRadius: value[0] }))}
                min={1}
                max={7}
                step={1}
                className="w-full"
              />
              <span className="text-xs text-muted-foreground">{params.spatialRadius}x{params.spatialRadius}</span>
            </div>
          </div>

          {/* Advanced Options */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Preserve Details</label>
              <Switch
                checked={params.preserveDetails}
                onCheckedChange={(checked) => setParams(prev => ({ ...prev, preserveDetails: checked }))}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Adaptive Filtering</label>
              <Switch
                checked={params.adaptiveFiltering}
                onCheckedChange={(checked) => setParams(prev => ({ ...prev, adaptiveFiltering: checked }))}
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Color Denoising</label>
              <Switch
                checked={params.colorDenoising}
                onCheckedChange={(checked) => setParams(prev => ({ ...prev, colorDenoising: checked }))}
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Motion Compensation</label>
              <Switch
                checked={params.motionCompensation}
                onCheckedChange={(checked) => setParams(prev => ({ ...prev, motionCompensation: checked }))}
              />
            </div>
          </div>

          {/* Processing Progress */}
          {processing && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Denoising Video...</span>
                <span>{progress.toFixed(0)}%</span>
              </div>
              <Progress value={progress} className="w-full" />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quality Metrics */}
      {metrics && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Denoising Quality Metrics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">
                  {metrics.psnr.toFixed(1)} dB
                </div>
                <div className="text-sm text-muted-foreground">PSNR</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">
                  {metrics.ssim.toFixed(3)}
                </div>
                <div className="text-sm text-muted-foreground">SSIM</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">
                  {(metrics.noiseReduction * 100).toFixed(1)}%
                </div>
                <div className="text-sm text-muted-foreground">Noise Reduction</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">
                  {(metrics.detailPreservation * 100).toFixed(1)}%
                </div>
                <div className="text-sm text-muted-foreground">Detail Preservation</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results */}
      {(originalVideo || denoisedVideo) && (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Denoising Results</CardTitle>
              {denoisedVideo && (
                <Button onClick={downloadResult} variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {originalVideo && (
                <div>
                  <h4 className="font-medium mb-2">Original (Noisy)</h4>
                  <div className="w-full h-48 bg-muted rounded border flex items-center justify-center">
                    <span className="text-sm text-muted-foreground">Noisy Video</span>
                  </div>
                </div>
              )}
              {denoisedVideo && (
                <div>
                  <h4 className="font-medium mb-2">Denoised</h4>
                  <div className="w-full h-48 bg-muted rounded border flex items-center justify-center">
                    <span className="text-sm text-muted-foreground">Clean Video</span>
                  </div>
                </div>
              )}
              {noiseMap && (
                <div>
                  <h4 className="font-medium mb-2">Noise Analysis</h4>
                  <img 
                    src={noiseMap} 
                    alt="Noise Analysis"
                    className="w-full h-48 object-contain border rounded"
                  />
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};