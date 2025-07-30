import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Brain, Zap, Heart, Smile } from 'lucide-react';

interface EmotionState {
  joy: number;
  calm: number;
  focus: number;
  energy: number;
}

const emotionPresets = [
  { name: 'Neutral', icon: '😐', values: { joy: 50, calm: 50, focus: 50, energy: 50 } },
  { name: 'Energetic', icon: '⚡', values: { joy: 70, calm: 30, focus: 80, energy: 90 } },
  { name: 'Calm', icon: '🧘', values: { joy: 40, calm: 90, focus: 70, energy: 30 } },
  { name: 'Joyful', icon: '😊', values: { joy: 90, calm: 60, focus: 50, energy: 70 } },
  { name: 'Mysterious', icon: '🌙', values: { joy: 30, calm: 70, focus: 90, energy: 40 } },
  { name: 'Creative', icon: '🎨', values: { joy: 80, calm: 40, focus: 85, energy: 75 } }
];

export function EmotionEngine() {
  const [emotions, setEmotions] = useState<EmotionState>({
    joy: 50,
    calm: 50,
    focus: 50,
    energy: 50
  });
  
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Simulate emotion analysis from voice/text input
  const analyzeEmotion = () => {
    setIsAnalyzing(true);
    
    // Simulate analysis delay
    setTimeout(() => {
      const randomVariation = () => Math.random() * 20 - 10; // ±10 variation
      
      setEmotions(prev => ({
        joy: Math.max(0, Math.min(100, prev.joy + randomVariation())),
        calm: Math.max(0, Math.min(100, prev.calm + randomVariation())),
        focus: Math.max(0, Math.min(100, prev.focus + randomVariation())),
        energy: Math.max(0, Math.min(100, prev.energy + randomVariation()))
      }));
      
      setIsAnalyzing(false);
    }, 1500);
  };

  const applyPreset = (preset: typeof emotionPresets[0]) => {
    setEmotions(preset.values);
    setActivePreset(preset.name);
  };

  const getEmotionColor = (value: number) => {
    if (value > 70) return 'text-neon-cyan';
    if (value > 40) return 'text-accent';
    return 'text-muted-foreground';
  };

  return (
    <Card className="bg-card/50 backdrop-blur border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-primary" />
          Emotion Engine
          {isAnalyzing && (
            <Badge variant="secondary" className="animate-pulse">
              <Zap className="h-3 w-3 mr-1" />
              Analyzing
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Emotion Readouts */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm flex items-center gap-1">
                <Heart className="h-3 w-3" />
                Joy
              </span>
              <span className={`text-sm font-mono ${getEmotionColor(emotions.joy)}`}>
                {emotions.joy.toFixed(0)}%
              </span>
            </div>
            <Progress value={emotions.joy} className="h-2" />
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm flex items-center gap-1">
                <Smile className="h-3 w-3" />
                Calm
              </span>
              <span className={`text-sm font-mono ${getEmotionColor(emotions.calm)}`}>
                {emotions.calm.toFixed(0)}%
              </span>
            </div>
            <Progress value={emotions.calm} className="h-2" />
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm flex items-center gap-1">
                <Brain className="h-3 w-3" />
                Focus
              </span>
              <span className={`text-sm font-mono ${getEmotionColor(emotions.focus)}`}>
                {emotions.focus.toFixed(0)}%
              </span>
            </div>
            <Progress value={emotions.focus} className="h-2" />
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm flex items-center gap-1">
                <Zap className="h-3 w-3" />
                Energy
              </span>
              <span className={`text-sm font-mono ${getEmotionColor(emotions.energy)}`}>
                {emotions.energy.toFixed(0)}%
              </span>
            </div>
            <Progress value={emotions.energy} className="h-2" />
          </div>
        </div>

        {/* Emotion Presets */}
        <div>
          <h4 className="text-sm font-medium mb-3">Emotion Presets</h4>
          <div className="grid grid-cols-3 gap-2">
            {emotionPresets.map((preset) => (
              <Button
                key={preset.name}
                onClick={() => applyPreset(preset)}
                variant={activePreset === preset.name ? "default" : "outline"}
                size="sm"
                className="flex-col h-auto p-2"
              >
                <span className="text-lg mb-1">{preset.icon}</span>
                <span className="text-xs">{preset.name}</span>
              </Button>
            ))}
          </div>
        </div>

        {/* Analysis Controls */}
        <div className="flex justify-center">
          <Button
            onClick={analyzeEmotion}
            disabled={isAnalyzing}
            variant="outline"
            className="min-w-32"
          >
            {isAnalyzing ? (
              <>
                <Zap className="mr-2 h-4 w-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Brain className="mr-2 h-4 w-4" />
                Analyze Emotion
              </>
            )}
          </Button>
        </div>
        
        <div className="text-xs text-muted-foreground text-center">
          Emotion analysis for creative expression • Real-time mood adaptation
        </div>
      </CardContent>
    </Card>
  );
}