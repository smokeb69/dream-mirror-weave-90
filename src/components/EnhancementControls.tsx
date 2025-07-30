import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Palette, Sparkles, Zap, Settings, PlayCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useVideoProcessing } from './VideoProcessingEngine';

interface EnhancementControlsProps {
  isSystemActive: boolean;
  selectedVideo: File;
  onStartProcessing: () => void;
}

export const EnhancementControls = ({ 
  isSystemActive, 
  selectedVideo, 
  onStartProcessing 
}: EnhancementControlsProps) => {
  const [colorizeEnabled, setColorizeEnabled] = useState(true);
  const [upscaleEnabled, setUpscaleEnabled] = useState(false);
  const [denoisingLevel, setDenoisingLevel] = useState([50]);
  const [sharpnessLevel, setSharpnessLevel] = useState([30]);
  const [saturationLevel, setSaturationLevel] = useState([75]);
  const [upscaleFactor, setUpscaleFactor] = useState("2x");
  const [colorModel, setColorModel] = useState("auto");
  const [advancedMode, setAdvancedMode] = useState("none");
  const [isProcessing, setIsProcessing] = useState(false);

  const { processVideo } = useVideoProcessing();

  const handleStartProcessing = async () => {
    if (!isSystemActive) {
      toast.error("Please start the system first");
      return;
    }
    
    const settings = {
      colorize: colorizeEnabled,
      upscale: upscaleEnabled,
      denoising: denoisingLevel[0],
      sharpness: sharpnessLevel[0],
      saturation: saturationLevel[0],
      upscaleFactor,
      colorModel,
      advancedMode
    };
    
    try {
      setIsProcessing(true);
      console.log("Starting video processing with settings:", settings);
      
      const jobId = await processVideo(selectedVideo, settings);
      toast.success(`Video processing started - Job ID: ${jobId}`);
      onStartProcessing();
      
    } catch (error) {
      toast.error("Failed to start video processing");
      console.error("Processing error:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Main Enhancement Options */}
      <Card className="bg-card/50 backdrop-blur border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5 text-primary" />
            Enhancement Options
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Colorization */}
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label className="text-sm font-medium">AI Colorization</Label>
              <p className="text-xs text-muted-foreground">
                Convert black & white footage to full color
              </p>
            </div>
            <Switch
              checked={colorizeEnabled}
              onCheckedChange={setColorizeEnabled}
            />
          </div>

          {colorizeEnabled && (
            <div className="pl-4 border-l-2 border-primary/20 space-y-4">
              <div className="space-y-2">
                <Label className="text-sm">Color Model</Label>
                <Select value={colorModel} onValueChange={setColorModel}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="auto">Auto Detection</SelectItem>
                    <SelectItem value="vintage">Vintage Film</SelectItem>
                    <SelectItem value="realistic">Photo Realistic</SelectItem>
                    <SelectItem value="vibrant">Vibrant Colors</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-sm">
                  Color Saturation: {saturationLevel[0]}%
                </Label>
                <Slider
                  value={saturationLevel}
                  onValueChange={setSaturationLevel}
                  max={150}
                  min={0}
                  step={5}
                  className="w-full"
                />
              </div>
            </div>
          )}

          {/* Upscaling */}
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Label className="text-sm font-medium">AI Upscaling</Label>
              <p className="text-xs text-muted-foreground">
                Enhance resolution and quality
              </p>
            </div>
            <Switch
              checked={upscaleEnabled}
              onCheckedChange={setUpscaleEnabled}
            />
          </div>

          {upscaleEnabled && (
            <div className="pl-4 border-l-2 border-primary/20 space-y-4">
              <div className="space-y-2">
                <Label className="text-sm">Upscale Factor</Label>
                <Select value={upscaleFactor} onValueChange={setUpscaleFactor}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1.5x">1.5x Resolution</SelectItem>
                    <SelectItem value="2x">2x Resolution</SelectItem>
                    <SelectItem value="4x">4x Resolution</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Advanced Settings */}
      <Card className="bg-card/50 backdrop-blur border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-primary" />
            Advanced Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label className="text-sm">
              Noise Reduction: {denoisingLevel[0]}%
            </Label>
            <Slider
              value={denoisingLevel}
              onValueChange={setDenoisingLevel}
              max={100}
              min={0}
              step={5}
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-sm">
              Sharpness Enhancement: {sharpnessLevel[0]}%
            </Label>
            <Slider
              value={sharpnessLevel}
              onValueChange={setSharpnessLevel}
              max={100}
              min={0}
              step={5}
              className="w-full"
            />
          </div>
        </CardContent>
      </Card>

      {/* Specialized Visual Modes */}
      <Card className="bg-card/50 backdrop-blur border-purple-500/30">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-purple-400" />
            Specialized Visual Modes
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-sm">Enhancement Mode</Label>
            <Select value={advancedMode} onValueChange={setAdvancedMode}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Standard Enhancement</SelectItem>
                <SelectItem value="ultraviolet">🟣 Ultraviolet - UV spectrum shifts</SelectItem>
                <SelectItem value="hyperviolet">🔮 Hyperviolet - Deep spectrum processing</SelectItem>
                <SelectItem value="infrared">🔥 Infrared - Heat mapping visualization</SelectItem>
                <SelectItem value="xray">💀 X-Ray Vision - Penetrative enhancement</SelectItem>
                <SelectItem value="psychovisual">🧠 Psychovisual Boost - Brain-optimized colors</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          {advancedMode !== "none" && (
            <div className="p-3 bg-purple-500/10 rounded-lg border border-purple-500/20">
              <p className="text-xs text-purple-300 font-medium">
                {advancedMode === "ultraviolet" && "Simulated UV enhancement with purple-blue shifts"}
                {advancedMode === "hyperviolet" && "Deep spectrum processing for captivating visuals"}
                {advancedMode === "infrared" && "Heat mapping visualization with warm color palette"}
                {advancedMode === "xray" && "Penetrative visual enhancement revealing hidden details"}
                {advancedMode === "psychovisual" && "Brain-optimized color enhancement for maximum impact"}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Processing Controls */}
      <Card className="bg-card/50 backdrop-blur border-primary/20">
        <CardContent className="pt-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-sm font-medium">Ready to Process</p>
              <p className="text-xs text-muted-foreground">
                File: {selectedVideo.name}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {colorizeEnabled && (
                <Badge variant="secondary" className="text-xs">
                  <Palette className="h-3 w-3 mr-1" />
                  Colorize
                </Badge>
              )}
              {upscaleEnabled && (
                <Badge variant="secondary" className="text-xs">
                  <Sparkles className="h-3 w-3 mr-1" />
                  Upscale
                </Badge>
              )}
              {advancedMode !== "none" && (
                <Badge variant="secondary" className="text-xs bg-purple-500/20 text-purple-300">
                  <Zap className="h-3 w-3 mr-1" />
                  {advancedMode}
                </Badge>
              )}
            </div>
          </div>
          
          <Button
            onClick={handleStartProcessing}
            disabled={!isSystemActive || isProcessing}
            className="w-full"
            variant="neon"
            size="lg"
          >
            <PlayCircle className="mr-2 h-5 w-5" />
            {isProcessing ? 'Processing...' : 'Start Enhancement'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};