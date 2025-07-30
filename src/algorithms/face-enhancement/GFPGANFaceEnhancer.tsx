import React, { useState, useRef } from 'react';
import { User, Upload, Download, Settings, Zap, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';

interface GFPGANParams {
  model: 'GFPGANv1' | 'GFPGANv1.2' | 'GFPGANv1.3' | 'GFPGANv1.4';
  upscale: number;
  faceEnhance: boolean;
  backgroundEnhance: boolean;
  onlyCenter: boolean;
  aligned: boolean;
  pastefaceBack: boolean;
  suffixOutput: string;
}

export const GFPGANFaceEnhancer: React.FC = () => {
  const [params, setParams] = useState<GFPGANParams>({
    model: 'GFPGANv1.4',
    upscale: 2,
    faceEnhance: true,
    backgroundEnhance: true,
    onlyCenter: false,
    aligned: false,
    pastefaceBack: true,
    suffixOutput: 'out'
  });

  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [enhancedImage, setEnhancedImage] = useState<string | null>(null);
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
      `Loading ${params.model} model...`,
      'Detecting faces in image...',
      'Aligning facial features...',
      'Enhancing face details...',
      'Processing background...',
      'Upscaling to target resolution...',
      'Blending enhanced face back...',
      'Finalizing result...'
    ];

    for (let i = 0; i < logSteps.length; i++) {
      setProcessingLog(prev => [...prev, logSteps[i]]);
      await new Promise(resolve => setTimeout(resolve, 700));
      setProgress(((i + 1) / logSteps.length) * 100);
    }

    // Simulate enhanced result
    setEnhancedImage(originalImage);
    setProcessing(false);
  };

  const downloadResult = () => {
    if (enhancedImage) {
      const link = document.createElement('a');
      link.href = enhancedImage;
      link.download = `gfpgan_enhanced_${params.suffixOutput}.jpg`;
      link.click();
    }
  };

  return (
    <div className="w-full space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            GFPGAN Face Enhancement - TencentARC Integration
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
              Upload Image for Face Enhancement
            </Button>
          </div>

          {/* Model Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium">GFPGAN Model</label>
            <div className="flex gap-2 flex-wrap">
              {(['GFPGANv1', 'GFPGANv1.2', 'GFPGANv1.3', 'GFPGANv1.4'] as const).map((model) => (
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
              <label className="text-sm font-medium">Upscale Factor</label>
              <Slider
                value={[params.upscale]}
                onValueChange={(value) => setParams(prev => ({ ...prev, upscale: value[0] }))}
                min={1}
                max={8}
                step={1}
                className="w-full"
              />
              <span className="text-xs text-muted-foreground">{params.upscale}x</span>
            </div>
          </div>

          {/* Enhancement Options */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Face Enhancement</label>
              <Switch
                checked={params.faceEnhance}
                onCheckedChange={(checked) => setParams(prev => ({ ...prev, faceEnhance: checked }))}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Background Enhancement</label>
              <Switch
                checked={params.backgroundEnhance}
                onCheckedChange={(checked) => setParams(prev => ({ ...prev, backgroundEnhance: checked }))}
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Only Center Face</label>
              <Switch
                checked={params.onlyCenter}
                onCheckedChange={(checked) => setParams(prev => ({ ...prev, onlyCenter: checked }))}
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Paste Face Back</label>
              <Switch
                checked={params.pastefaceBack}
                onCheckedChange={(checked) => setParams(prev => ({ ...prev, pastefaceBack: checked }))}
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
      {(originalImage || enhancedImage) && (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Enhancement Results</CardTitle>
              {enhancedImage && (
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
              {enhancedImage && (
                <div>
                  <h4 className="font-medium mb-2">Enhanced</h4>
                  <img 
                    src={enhancedImage} 
                    alt="Enhanced"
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