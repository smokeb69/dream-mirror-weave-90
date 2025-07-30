import React, { useState, useRef } from 'react';
import { Sun, Moon, Settings, Upload, Download, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';

interface HDRParams {
  toneMapper: 'drago' | 'reinhard' | 'mantiuk' | 'unclTMO';
  gamma: number;
  exposure: number;
  saturation: number;
  adaptationFactor: number;
  enableTemporalConsistency: boolean;
  colorCorrectionStrength: number;
  preserveContrast: boolean;
  localAdaptation: boolean;
}

export const HDRToneMappingProcessor: React.FC = () => {
  const [params, setParams] = useState<HDRParams>({
    toneMapper: 'unclTMO',
    gamma: 2.2,
    exposure: 0.0,
    saturation: 1.0,
    adaptationFactor: 1.0,
    enableTemporalConsistency: true,
    colorCorrectionStrength: 0.5,
    preserveContrast: true,
    localAdaptation: true
  });

  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [luminanceMap, setLuminanceMap] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setOriginalImage(e.target?.result as string);
        processHDR(file);
      };
      reader.readAsDataURL(file);
    }
  };

  const processHDR = async (file: File) => {
    setProcessing(true);
    setProgress(0);
    
    const steps = [
      'Loading HDR image...',
      'Analyzing dynamic range...',
      'Computing luminance map...',
      'Applying tone mapping algorithm...',
      'Performing color correction...',
      'Enhancing local contrast...',
      'Finalizing output...'
    ];

    for (let i = 0; i < steps.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 600));
      setProgress(((i + 1) / steps.length) * 100);
    }

    // Simulate processed results
    setProcessedImage(originalImage);
    setLuminanceMap(`data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><defs><linearGradient id="lum" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" style="stop-color:#000000;stop-opacity:1" /><stop offset="50%" style="stop-color:#808080;stop-opacity:1" /><stop offset="100%" style="stop-color:#ffffff;stop-opacity:1" /></linearGradient></defs><rect width="400" height="300" fill="url(#lum)"/><text x="200" y="150" text-anchor="middle" fill="white" font-size="16">Luminance Map</text></svg>')}`);
    setProcessing(false);
  };

  const downloadResult = () => {
    if (processedImage) {
      const link = document.createElement('a');
      link.href = processedImage;
      link.download = 'hdr_tone_mapped.jpg';
      link.click();
    }
  };

  return (
    <div className="w-full space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sun className="h-5 w-5" />
            HDR Tone Mapping - UnCLTMO Integration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* File Upload */}
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,.hdr,.exr"
              onChange={handleFileUpload}
              className="hidden"
            />
            <Button 
              onClick={() => fileInputRef.current?.click()}
              variant="outline"
              className="w-full"
            >
              <Upload className="h-4 w-4 mr-2" />
              Upload HDR Image/Video
            </Button>
          </div>

          {/* Tone Mapping Algorithm */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Tone Mapping Algorithm</label>
            <div className="flex gap-2 flex-wrap">
              {(['drago', 'reinhard', 'mantiuk', 'unclTMO'] as const).map((mapper) => (
                <Badge 
                  key={mapper}
                  variant={params.toneMapper === mapper ? 'default' : 'secondary'}
                  className="cursor-pointer"
                  onClick={() => setParams(prev => ({ ...prev, toneMapper: mapper }))}
                >
                  {mapper === 'unclTMO' ? 'UnCLTMO (AI)' : mapper}
                </Badge>
              ))}
            </div>
          </div>

          {/* Core Parameters */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Gamma Correction</label>
              <Slider
                value={[params.gamma]}
                onValueChange={(value) => setParams(prev => ({ ...prev, gamma: value[0] }))}
                min={1.0}
                max={3.0}
                step={0.1}
                className="w-full"
              />
              <span className="text-xs text-muted-foreground">{params.gamma.toFixed(1)}</span>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Exposure</label>
              <Slider
                value={[params.exposure]}
                onValueChange={(value) => setParams(prev => ({ ...prev, exposure: value[0] }))}
                min={-3.0}
                max={3.0}
                step={0.1}
                className="w-full"
              />
              <span className="text-xs text-muted-foreground">{params.exposure.toFixed(1)} EV</span>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Saturation</label>
              <Slider
                value={[params.saturation]}
                onValueChange={(value) => setParams(prev => ({ ...prev, saturation: value[0] }))}
                min={0.0}
                max={2.0}
                step={0.1}
                className="w-full"
              />
              <span className="text-xs text-muted-foreground">{params.saturation.toFixed(1)}</span>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Adaptation Factor</label>
              <Slider
                value={[params.adaptationFactor]}
                onValueChange={(value) => setParams(prev => ({ ...prev, adaptationFactor: value[0] }))}
                min={0.1}
                max={2.0}
                step={0.1}
                className="w-full"
              />
              <span className="text-xs text-muted-foreground">{params.adaptationFactor.toFixed(1)}</span>
            </div>
          </div>

          {/* Advanced Options */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Temporal Consistency</label>
              <Switch
                checked={params.enableTemporalConsistency}
                onCheckedChange={(checked) => setParams(prev => ({ ...prev, enableTemporalConsistency: checked }))}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Preserve Contrast</label>
              <Switch
                checked={params.preserveContrast}
                onCheckedChange={(checked) => setParams(prev => ({ ...prev, preserveContrast: checked }))}
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Local Adaptation</label>
              <Switch
                checked={params.localAdaptation}
                onCheckedChange={(checked) => setParams(prev => ({ ...prev, localAdaptation: checked }))}
              />
            </div>
          </div>

          {/* Processing Progress */}
          {processing && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Processing HDR...</span>
                <span>{progress.toFixed(0)}%</span>
              </div>
              <Progress value={progress} className="w-full" />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Results */}
      {(originalImage || processedImage) && (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>HDR Processing Results</CardTitle>
              {processedImage && (
                <Button onClick={downloadResult} variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {originalImage && (
                <div>
                  <h4 className="font-medium mb-2">Original HDR</h4>
                  <img 
                    src={originalImage} 
                    alt="Original HDR"
                    className="w-full h-48 object-contain border rounded"
                  />
                </div>
              )}
              {processedImage && (
                <div>
                  <h4 className="font-medium mb-2">Tone Mapped</h4>
                  <img 
                    src={processedImage} 
                    alt="Tone Mapped"
                    className="w-full h-48 object-contain border rounded"
                  />
                </div>
              )}
              {luminanceMap && (
                <div>
                  <h4 className="font-medium mb-2">Luminance Map</h4>
                  <img 
                    src={luminanceMap} 
                    alt="Luminance Map"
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