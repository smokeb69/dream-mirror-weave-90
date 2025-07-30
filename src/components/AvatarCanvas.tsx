import { useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';

interface AvatarCanvasProps {
  isActive: boolean;
  onToggle: () => void;
}

export function AvatarCanvas({ isActive, onToggle }: AvatarCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (isActive && videoRef.current) {
      // Get user media for webcam
      navigator.mediaDevices.getUserMedia({ video: true, audio: false })
        .then(stream => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        })
        .catch(err => console.error('Error accessing webcam:', err));
    }
  }, [isActive]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    
    if (!canvas || !video || !isActive) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const drawFrame = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw video feed
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      // Add digital overlay effects
      ctx.strokeStyle = '#00ffff';
      ctx.lineWidth = 2;
      
      // Draw digital grid overlay
      for (let i = 0; i < canvas.width; i += 50) {
        ctx.globalAlpha = 0.3;
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
      }
      
      for (let i = 0; i < canvas.height; i += 50) {
        ctx.globalAlpha = 0.3;
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(canvas.width, i);
        ctx.stroke();
      }
      
      ctx.globalAlpha = 1;
      
      requestAnimationFrame(drawFrame);
    };

    if (video.readyState >= 2) {
      drawFrame();
    } else {
      video.addEventListener('loadeddata', drawFrame);
    }
  }, [isActive]);

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        width={640}
        height={480}
        className="w-full max-w-2xl aspect-video bg-card border border-primary/20 rounded-lg shadow-neon"
      />
      <video
        ref={videoRef}
        autoPlay
        muted
        className="hidden"
      />
      <div className="absolute top-4 right-4 flex gap-2">
        <Button
          onClick={onToggle}
          variant={isActive ? "destructive" : "default"}
          size="sm"
        >
          {isActive ? "Stop" : "Start"} Feed
        </Button>
      </div>
    </div>
  );
}