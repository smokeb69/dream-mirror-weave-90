import React, { useState, useRef } from 'react';
import { Palette, Upload, Download, Settings, Zap, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';

interface ColorizationParams {
  model: 'artistic' | 'stable' | 'video';
  renderFactor: number;
  saturation: number;
  brightness: number;
  contrast: number;
  enableTemporalConsistency: boolean;
  colorPreservation: number;
  skinToneCorrection: boolean;
}

export const DeOldifyColorizer: React.FC = () => {
  const [params, setParams] = useState<ColorizationParams>({
    model: 'artistic',
    renderFactor: 35,
    saturation: 1.0,
    brightness: 1.0,
    contrast: 1.0,
    enableTemporalConsistency: true,
    colorPreservation: 0.3,
    skinToneCorrection: true
  });

  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [colorizedImage, setColorizedImage] = useState<string | null>(null);
  const [processingLog, setProcessingLog] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setOriginalImage(e.target?.result as string);
        processImage(file);
      };
      reader.readAsDataURL(file);
    }
  };

  const processImage = async (file: File) => {
    setProcessing(true);
    setProgress(0);
    setProcessingLog([]);
    
    const logSteps = [
      'Loading DeOldify model...',
      'Preprocessing image...',
      'Analyzing image content...',
      'Generating color predictions...',
      'Applying temporal consistency...',
      'Post-processing results...',
      'Finalizing colorization...'
    ];

    for (let i = 0; i < logSteps.length; i++) {
      setProcessingLog(prev => [...prev, logSteps[i]]);
      await new Promise(resolve => setTimeout(resolve, 800));
      setProgress(((i + 1) / logSteps.length) * 100);
    }

    // Simulate colorized result (in real implementation, this would be the actual result)
    setColorizedImage(originalImage); // For demo purposes
    setProcessing(false);
  };

  const downloadResult = () => {
    if (colorizedImage) {
      const link = document.createElement('a');
      link.href = colorizedImage;
      link.download = 'colorized_image.jpg';
      link.click();
    }
  };

  return (
    <div className="w-full space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5" />
            DeOldify AI Colorization
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* File Upload */}
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*"
              onChange={handleFileUpload}
              className="hidden"
            />
            <Button 
              onClick={() => fileInputRef.current?.click()}
              variant="outline"
              className="w-full"
            >
              <Upload className="h-4 w-4 mr-2" />
              Upload Image/Video for Colorization
            </Button>
          </div>

          {/* Model Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium">DeOldify Model</label>
            <div className="flex gap-2">
              {(['artistic', 'stable', 'video'] as const).map((model) => (
                <Badge 
                  key={model}
                  variant={params.model === model ? 'default' : 'secondary'}
                  className="cursor-pointer"
                  onClick={() => setParams(prev => ({ ...prev, model }))}
                >
                  {model}
                </Badge>
              ))}
            </div>
          </div>

          {/* Parameters */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Render Factor</label>
              <Slider
                value={[params.renderFactor]}
                onValueChange={(value) => setParams(prev => ({ ...prev, renderFactor: value[0] }))}
                min={7}
                max={45}
                step={1}
                className="w-full"
              />
              <span className="text-xs text-muted-foreground">{params.renderFactor}</span>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Saturation</label>
              <Slider
                value={[params.saturation]}
                onValueChange={(value) => setParams(prev => ({ ...prev, saturation: value[0] }))}
                min={0.5}
                max={2.0}
                step={0.1}
                className="w-full"
              />
              <span className="text-xs text-muted-foreground">{params.saturation.toFixed(1)}</span>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Color Preservation</label>
              <Slider
                value={[params.colorPreservation]}
                onValueChange={(value) => setParams(prev => ({ ...prev, colorPreservation: value[0] }))}
                min={0}
                max={1}
                step={0.1}
                className="w-full"
              />
              <span className="text-xs text-muted-foreground">{params.colorPreservation.toFixed(1)}</span>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Brightness</label>
              <Slider
                value={[params.brightness]}
                onValueChange={(value) => setParams(prev => ({ ...prev, brightness: value[0] }))}
                min={0.5}
                max={2.0}
                step={0.1}
                className="w-full"
              />
              <span className="text-xs text-muted-foreground">{params.brightness.toFixed(1)}</span>
            </div>
          </div>

          {/* Advanced Options */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Temporal Consistency (Video)</label>
              <Switch
                checked={params.enableTemporalConsistency}
                onCheckedChange={(checked) => setParams(prev => ({ ...prev, enableTemporalConsistency: checked }))}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Skin Tone Correction</label>
              <Switch
                checked={params.skinToneCorrection}
                onCheckedChange={(checked) => setParams(prev => ({ ...prev, skinToneCorrection: checked }))}
              />
            </div>
          </div>

          {/* Processing Progress */}
          {processing && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Processing...</span>
                <span>{progress.toFixed(0)}%</span>
              </div>
              <Progress value={progress} className="w-full" />
              <div className="bg-muted p-3 rounded text-xs font-mono max-h-32 overflow-y-auto">
                {processingLog.map((log, index) => (
                  <div key={index}>{log}</div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Results */}
      {(originalImage || colorizedImage) && (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Colorization Results</CardTitle>
              {colorizedImage && (
                <Button onClick={downloadResult} variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {originalImage && (
                <div>
                  <h4 className="font-medium mb-2">Original</h4>
                  <img 
                    src={originalImage} 
                    alt="Original"
                    className="w-full h-64 object-contain border rounded"
                  />
                </div>
              )}
              {colorizedImage && (
                <div>
                  <h4 className="font-medium mb-2">Colorized</h4>
                  <img 
                    src={colorizedImage} 
                    alt="Colorized"
                    className="w-full h-64 object-contain border rounded"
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