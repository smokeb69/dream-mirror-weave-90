import React, { useState, useRef } from 'react';
import { Thermometer, Upload, Download, Settings, Eye, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';

interface ThermalParams {
  colormap: 'hot' | 'jet' | 'rainbow' | 'turbo' | 'plasma';
  temperatureRange: [number, number];
  alphaBlending: number;
  contourLines: boolean;
  isothermalRegions: boolean;
  temperatureScale: boolean;
  noiseReduction: boolean;
  edgeEnhancement: boolean;
}

export const ThermalHeatmapProcessor: React.FC = () => {
  const [params, setParams] = useState<ThermalParams>({
    colormap: 'hot',
    temperatureRange: [20, 100],
    alphaBlending: 0.7,
    contourLines: true,
    isothermalRegions: false,
    temperatureScale: true,
    noiseReduction: true,
    edgeEnhancement: false
  });

  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [thermalImage, setThermalImage] = useState<string | null>(null);
  const [heatmapOverlay, setHeatmapOverlay] = useState<string | null>(null);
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
    
    const steps = [
      'Loading thermal imaging algorithms...',
      'Converting to thermal data...',
      'Applying temperature mapping...',
      'Generating color heatmap...',
      'Computing isothermal regions...',
      'Drawing contour lines...',
      'Applying noise reduction...',
      'Finalizing thermal visualization...'
    ];

    for (let i = 0; i < steps.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 600));
      setProgress(((i + 1) / steps.length) * 100);
    }

    // Simulate thermal heatmap
    setThermalImage(originalImage);
    setHeatmapOverlay(`data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300"><defs><radialGradient id="heat" cx="50%" cy="50%" r="50%"><stop offset="0%" style="stop-color:#ff0000;stop-opacity:0.8" /><stop offset="30%" style="stop-color:#ff8800;stop-opacity:0.6" /><stop offset="60%" style="stop-color:#ffff00;stop-opacity:0.4" /><stop offset="100%" style="stop-color:#0000ff;stop-opacity:0.2" /></radialGradient></defs><rect width="400" height="300" fill="url(#heat)"/><text x="200" y="150" text-anchor="middle" fill="white" font-size="16">Thermal Heatmap</text></svg>')}`);
    setProcessing(false);
  };

  const downloadResult = () => {
    if (thermalImage) {
      const link = document.createElement('a');
      link.href = thermalImage;
      link.download = 'thermal_heatmap.jpg';
      link.click();
    }
  };

  return (
    <div className="w-full space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Thermometer className="h-5 w-5" />
            Thermal Heatmap Processing - HeatmapCV Integration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* File Upload */}
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
            <Button 
              onClick={() => fileInputRef.current?.click()}
              variant="outline"
              className="w-full"
            >
              <Upload className="h-4 w-4 mr-2" />
              Upload Image for Thermal Analysis
            </Button>
          </div>

          {/* Colormap Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Thermal Colormap</label>
            <div className="flex gap-2 flex-wrap">
              {(['hot', 'jet', 'rainbow', 'turbo', 'plasma'] as const).map((colormap) => (
                <Badge 
                  key={colormap}
                  variant={params.colormap === colormap ? 'default' : 'secondary'}
                  className="cursor-pointer"
                  onClick={() => setParams(prev => ({ ...prev, colormap }))}
                >
                  {colormap}
                </Badge>
              ))}
            </div>
          </div>

          {/* Temperature Range */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Temperature Range (°C)</label>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs">Min: {params.temperatureRange[0]}°C</label>
                <Slider
                  value={[params.temperatureRange[0]]}
                  onValueChange={(value) => setParams(prev => ({ 
                    ...prev, 
                    temperatureRange: [value[0], prev.temperatureRange[1]] 
                  }))}
                  min={-50}
                  max={200}
                  step={5}
                  className="w-full"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs">Max: {params.temperatureRange[1]}°C</label>
                <Slider
                  value={[params.temperatureRange[1]]}
                  onValueChange={(value) => setParams(prev => ({ 
                    ...prev, 
                    temperatureRange: [prev.temperatureRange[0], value[0]] 
                  }))}
                  min={-50}
                  max={200}
                  step={5}
                  className="w-full"
                />
              </div>
            </div>
          </div>

          {/* Alpha Blending */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Alpha Blending: {params.alphaBlending.toFixed(1)}</label>
            <Slider
              value={[params.alphaBlending]}
              onValueChange={(value) => setParams(prev => ({ ...prev, alphaBlending: value[0] }))}
              min={0.1}
              max={1.0}
              step={0.1}
              className="w-full"
            />
          </div>

          {/* Visualization Options */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Contour Lines</label>
              <Switch
                checked={params.contourLines}
                onCheckedChange={(checked) => setParams(prev => ({ ...prev, contourLines: checked }))}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Isothermal Regions</label>
              <Switch
                checked={params.isothermalRegions}
                onCheckedChange={(checked) => setParams(prev => ({ ...prev, isothermalRegions: checked }))}
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Temperature Scale</label>
              <Switch
                checked={params.temperatureScale}
                onCheckedChange={(checked) => setParams(prev => ({ ...prev, temperatureScale: checked }))}
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Noise Reduction</label>
              <Switch
                checked={params.noiseReduction}
                onCheckedChange={(checked) => setParams(prev => ({ ...prev, noiseReduction: checked }))}
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Edge Enhancement</label>
              <Switch
                checked={params.edgeEnhancement}
                onCheckedChange={(checked) => setParams(prev => ({ ...prev, edgeEnhancement: checked }))}
              />
            </div>
          </div>

          {/* Processing Progress */}
          {processing && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Processing Thermal Heatmap...</span>
                <span>{progress.toFixed(0)}%</span>
              </div>
              <Progress value={progress} className="w-full" />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Results */}
      {(originalImage || thermalImage) && (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Thermal Analysis Results</CardTitle>
              {thermalImage && (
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
                  <h4 className="font-medium mb-2">Original Image</h4>
                  <img 
                    src={originalImage} 
                    alt="Original"
                    className="w-full h-48 object-contain border rounded"
                  />
                </div>
              )}
              {thermalImage && (
                <div>
                  <h4 className="font-medium mb-2">Thermal Analysis</h4>
                  <img 
                    src={thermalImage} 
                    alt="Thermal"
                    className="w-full h-48 object-contain border rounded"
                  />
                </div>
              )}
              {heatmapOverlay && (
                <div>
                  <h4 className="font-medium mb-2">Heatmap Overlay</h4>
                  <img 
                    src={heatmapOverlay} 
                    alt="Heatmap"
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