import React, { useState, useRef } from 'react';
import { Play, Pause, SkipForward, SkipBack, Settings, Download, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';

interface SceneDetectionParams {
  threshold: number;
  minSceneLength: number;
  method: 'content' | 'histogram' | 'adaptive';
  enableSmoothing: boolean;
  blockSize: number;
}

interface DetectedScene {
  startFrame: number;
  endFrame: number;
  startTime: string;
  endTime: string;
  confidence: number;
  thumbnail: string;
}

export const SceneDetectionProcessor: React.FC = () => {
  const [params, setParams] = useState<SceneDetectionParams>({
    threshold: 30.0,
    minSceneLength: 15,
    method: 'content',
    enableSmoothing: true,
    blockSize: 32
  });

  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [scenes, setScenes] = useState<DetectedScene[]>([]);
  const [selectedScene, setSelectedScene] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      processVideo(file);
    }
  };

  const processVideo = async (file: File) => {
    setProcessing(true);
    setProgress(0);
    
    // Simulate PySceneDetect processing
    const totalFrames = 3600; // Example: 2 minutes at 30fps
    const detectedScenes: DetectedScene[] = [];
    
    // Simulate scene detection algorithm
    for (let i = 0; i < 10; i++) {
      await new Promise(resolve => setTimeout(resolve, 200));
      setProgress((i + 1) * 10);
      
      // Generate mock scenes
      const startFrame = i * 360;
      const endFrame = (i + 1) * 360;
      const startTime = formatTime(startFrame / 30);
      const endTime = formatTime(endFrame / 30);
      
      detectedScenes.push({
        startFrame,
        endFrame,
        startTime,
        endTime,
        confidence: 0.7 + Math.random() * 0.3,
        thumbnail: `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="68" viewBox="0 0 120 68"><rect width="120" height="68" fill="#f0f0f0"/><text x="60" y="34" text-anchor="middle" dy=".3em" fill="#666">Scene ' + (i + 1) + '</text></svg>')}`
      });
    }
    
    setScenes(detectedScenes);
    setProcessing(false);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const exportSceneList = () => {
    const sceneData = scenes.map(scene => ({
      scene_number: scenes.indexOf(scene) + 1,
      start_time: scene.startTime,
      end_time: scene.endTime,
      start_frame: scene.startFrame,
      end_frame: scene.endFrame,
      confidence: scene.confidence.toFixed(3)
    }));
    
    const blob = new Blob([JSON.stringify(sceneData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'scene_detection_results.json';
    a.click();
  };

  return (
    <div className="w-full space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <SkipForward className="h-5 w-5" />
            Scene Detection - PySceneDetect Integration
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
              Upload Video for Scene Detection
            </Button>
          </div>

          {/* Detection Parameters */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Detection Threshold</label>
              <Slider
                value={[params.threshold]}
                onValueChange={(value) => setParams(prev => ({ ...prev, threshold: value[0] }))}
                min={10}
                max={50}
                step={1}
                className="w-full"
              />
              <span className="text-xs text-muted-foreground">{params.threshold}</span>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Min Scene Length (frames)</label>
              <Slider
                value={[params.minSceneLength]}
                onValueChange={(value) => setParams(prev => ({ ...prev, minSceneLength: value[0] }))}
                min={5}
                max={60}
                step={1}
                className="w-full"
              />
              <span className="text-xs text-muted-foreground">{params.minSceneLength}</span>
            </div>
          </div>

          {/* Detection Method */}
          <div className="flex gap-2">
            {(['content', 'histogram', 'adaptive'] as const).map((method) => (
              <Badge 
                key={method}
                variant={params.method === method ? 'default' : 'secondary'}
                className="cursor-pointer"
                onClick={() => setParams(prev => ({ ...prev, method }))}
              >
                {method}
              </Badge>
            ))}
          </div>

          {/* Processing Progress */}
          {processing && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Processing Video...</span>
                <span>{progress}%</span>
              </div>
              <Progress value={progress} className="w-full" />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Scene Results */}
      {scenes.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Detected Scenes ({scenes.length})</CardTitle>
              <Button onClick={exportSceneList} variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export Results
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {scenes.map((scene, index) => (
                <div 
                  key={index}
                  className={`border rounded-lg p-3 cursor-pointer transition-colors ${
                    selectedScene === index ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                  }`}
                  onClick={() => setSelectedScene(index)}
                >
                  <img 
                    src={scene.thumbnail} 
                    alt={`Scene ${index + 1}`}
                    className="w-full h-20 object-cover rounded mb-2"
                  />
                  <div className="space-y-1">
                    <div className="font-medium text-sm">Scene {index + 1}</div>
                    <div className="text-xs text-muted-foreground">
                      {scene.startTime} - {scene.endTime}
                    </div>
                    <div className="text-xs">
                      Confidence: {(scene.confidence * 100).toFixed(1)}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};