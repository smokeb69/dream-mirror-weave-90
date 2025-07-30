import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Mic, MicOff, Volume2 } from 'lucide-react';

interface VoiceControlsProps {
  isRecording: boolean;
  onToggleRecording: () => void;
}

export function VoiceControls({ isRecording, onToggleRecording }: VoiceControlsProps) {
  const [pitch, setPitch] = useState([50]);
  const [resonance, setResonance] = useState([50]);
  const [emotion, setEmotion] = useState([50]);
  const audioContextRef = useRef<AudioContext | null>(null);

  const initializeAudio = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioContextRef.current = new AudioContext();
      
      const source = audioContextRef.current.createMediaStreamSource(stream);
      const analyser = audioContextRef.current.createAnalyser();
      source.connect(analyser);
      
      console.log('Audio initialized');
    } catch (error) {
      console.error('Error accessing microphone:', error);
    }
  };

  const handleToggleRecording = () => {
    if (!isRecording) {
      initializeAudio();
    }
    onToggleRecording();
  };

  return (
    <Card className="bg-card/50 backdrop-blur border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Volume2 className="h-5 w-5 text-primary" />
          Voice Synthesis Controls
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex justify-center">
          <Button
            onClick={handleToggleRecording}
            variant={isRecording ? "destructive" : "default"}
            size="lg"
            className="min-w-32"
          >
            {isRecording ? (
              <>
                <MicOff className="mr-2 h-4 w-4" />
                Stop
              </>
            ) : (
              <>
                <Mic className="mr-2 h-4 w-4" />
                Record
              </>
            )}
          </Button>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              Pitch Modulation: {pitch[0]}%
            </label>
            <Slider
              value={pitch}
              onValueChange={setPitch}
              max={100}
              step={1}
              className="mt-2"
            />
          </div>
          
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              Resonance: {resonance[0]}%
            </label>
            <Slider
              value={resonance}
              onValueChange={setResonance}
              max={100}
              step={1}
              className="mt-2"
            />
          </div>
          
          <div>
            <label className="text-sm font-medium text-muted-foreground">
              Emotional Tone: {emotion[0]}%
            </label>
            <Slider
              value={emotion}
              onValueChange={setEmotion}
              max={100}
              step={1}
              className="mt-2"
            />
          </div>
        </div>
        
        <div className="text-xs text-muted-foreground text-center">
          Voice processing active • Ethical use only
        </div>
      </CardContent>
    </Card>
  );
}