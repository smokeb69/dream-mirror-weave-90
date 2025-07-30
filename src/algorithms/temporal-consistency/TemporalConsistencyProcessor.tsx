import React, { useState, useRef } from 'react';
import { Clock, Upload, Download, Settings, Zap, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';

interface TemporalParams {
  method: 'optical_flow' | 'feature_matching' | 'deep_learning' | 'tcvc';
  flowStrength: number;
  temporalWindow: number;
  motionThreshold: number;
  enableOcclusion: boolean;
  blendingFactor: number;
  stabilizationStrength: number;
  edgePreservation: boolean;
}

interface ConsistencyMetrics {
  flickerIndex: number;
  temporalStability: number;
  motionConsistency: number;
  edgePreservation: number;
}

export const TemporalConsistencyProcessor: React.FC = () => {
  const [params, setParams] = useState<TemporalParams>({
    method: 'tcvc',
    flowStrength: 0.8,
    temporalWindow: 5,
    motionThreshold: 0.1,
    enableOcclusion: true,
    blendingFactor: 0.7,
    stabilizationStrength: 0.6,
    edgePreservation: true
  });

  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [metrics, setMetrics] = useState<ConsistencyMetrics | null>(null);
  const [originalVideo, setOriginalVideo] = useState<string | null>(null);
  const [processedVideo, setProcessedVideo] = useState<string | null>(null);
  const [flowVisualization, setFlowVisualization] = useState<string | null>(null);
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
      'Loading video frames...',
      'Computing optical flow...',
      'Detecting motion vectors...',
      'Analyzing temporal features...',
      'Applying consistency constraints...',
      'Blending temporal frames...',
      'Optimizing stability...',
      'Computing quality metrics...'
    ];

    for (let i = 0; i < steps.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 700));
      setProgress(((i + 1) / steps.length) * 100);
    }

    // Simulate results
    setProcessedVideo(originalVideo);
    setFlowVisualization(`data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><defs><radialGradient id="flow" cx="50%" cy="50%" r="50%"><stop offset="0%" style="stop-color:#ff0000;stop-opacity:0.8" /><stop offset="50%" style="stop-color:#00ff00;stop-opacity:0.6" /><stop offset="100%" style="stop-color:#0000ff;stop-opacity:0.4" /></radialGradient></defs><rect width="400" height="300" fill="url(#flow)"/><text x="200" y="150" text-anchor="middle" fill="white" font-size="14">Optical Flow</text></svg>')}`);
    
    setMetrics({
      flickerIndex: 0.12 + Math.random() * 0.05,
      temporalStability: 0.85 + Math.random() * 0.1,
      motionConsistency: 0.92 + Math.random() * 0.05,
      edgePreservation: 0.88 + Math.random() * 0.08
    });

    setProcessing(false);
  };

  const downloadResult = () => {
    if (processedVideo) {
      const link = document.createElement('a');
      link.href = processedVideo;
      link.download = 'temporal_consistent_video.mp4';
      link.click();
    }
  };

  return (
    <div className="w-full space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Temporal Consistency Enhancement - TCVC Integration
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
              Upload Video for Temporal Enhancement
            </Button>
          </div>

          {/* Method Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Consistency Method</label>
            <div className="flex gap-2 flex-wrap">
              {(['optical_flow', 'feature_matching', 'deep_learning', 'tcvc'] as const).map((method) => (
                <Badge 
                  key={method}
                  variant={params.method === method ? 'default' : 'secondary'}
                  className="cursor-pointer"
                  onClick={() => setParams(prev => ({ ...prev, method }))}
                >
                  {method === 'tcvc' ? 'TCVC (AI)' : method.replace('_', ' ')}
                </Badge>
              ))}
            </div>
          </div>

          {/* Core Parameters */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Flow Strength</label>
              <Slider
                value={[params.flowStrength]}
                onValueChange={(value) => setParams(prev => ({ ...prev, flowStrength: value[0] }))}
                min={0.1}
                max={1.0}
                step={0.1}
                className="w-full"
              />
              <span className="text-xs text-muted-foreground">{params.flowStrength.toFixed(1)}</span>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Temporal Window</label>
              <Slider
                value={[params.temporalWindow]}
                onValueChange={(value) => setParams(prev => ({ ...prev, temporalWindow: value[0] }))}
                min={3}
                max={15}
                step={1}
                className="w-full"
              />
              <span className="text-xs text-muted-foreground">{params.temporalWindow} frames</span>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Motion Threshold</label>
              <Slider
                value={[params.motionThreshold]}
                onValueChange={(value) => setParams(prev => ({ ...prev, motionThreshold: value[0] }))}
                min={0.01}
                max={0.5}
                step={0.01}
                className="w-full"
              />
              <span className="text-xs text-muted-foreground">{params.motionThreshold.toFixed(2)}</span>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Blending Factor</label>
              <Slider
                value={[params.blendingFactor]}
                onValueChange={(value) => setParams(prev => ({ ...prev, blendingFactor: value[0] }))}
                min={0.1}
                max={1.0}
                step={0.1}
                className="w-full"
              />
              <span className="text-xs text-muted-foreground">{params.blendingFactor.toFixed(1)}</span>
            </div>
          </div>

          {/* Advanced Options */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Occlusion Handling</label>
              <Switch
                checked={params.enableOcclusion}
                onCheckedChange={(checked) => setParams(prev => ({ ...prev, enableOcclusion: checked }))}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Edge Preservation</label>
              <Switch
                checked={params.edgePreservation}
                onCheckedChange={(checked) => setParams(prev => ({ ...prev, edgePreservation: checked }))}
              />
            </div>
          </div>

          {/* Processing Progress */}
          {processing && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Processing Temporal Consistency...</span>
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
              <TrendingUp className="h-5 w-5" />
              Temporal Consistency Metrics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">
                  {(metrics.flickerIndex * 100).toFixed(1)}%
                </div>
                <div className="text-sm text-muted-foreground">Flicker Index</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">
                  {(metrics.temporalStability * 100).toFixed(1)}%
                </div>
                <div className="text-sm text-muted-foreground">Stability</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">
                  {(metrics.motionConsistency * 100).toFixed(1)}%
                </div>
                <div className="text-sm text-muted-foreground">Motion Consistency</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">
                  {(metrics.edgePreservation * 100).toFixed(1)}%
                </div>
                <div className="text-sm text-muted-foreground">Edge Preservation</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results */}
      {(originalVideo || processedVideo) && (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Processing Results</CardTitle>
              {processedVideo && (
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
                  <h4 className="font-medium mb-2">Original Video</h4>
                  <div className="w-full h-48 bg-muted rounded border flex items-center justify-center">
                    <span className="text-sm text-muted-foreground">Video Preview</span>
                  </div>
                </div>
              )}
              {processedVideo && (
                <div>
                  <h4 className="font-medium mb-2">Enhanced Video</h4>
                  <div className="w-full h-48 bg-muted rounded border flex items-center justify-center">
                    <span className="text-sm text-muted-foreground">Enhanced Preview</span>
                  </div>
                </div>
              )}
              {flowVisualization && (
                <div>
                  <h4 className="font-medium mb-2">Flow Visualization</h4>
                  <img 
                    src={flowVisualization} 
                    alt="Flow Visualization"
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