import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Activity, Cpu, Wifi, Shield, Camera, Mic } from 'lucide-react';

interface SystemMetrics {
  gpu: number;
  cpu: number;
  memory: number;
  latency: number;
}

export function SystemStatus() {
  const [metrics, setMetrics] = useState<SystemMetrics>({
    gpu: 0,
    cpu: 0,
    memory: 0,
    latency: 0
  });
  
  const [connections, setConnections] = useState({
    camera: false,
    microphone: false,
    network: true
  });

  // Simulate system metrics
  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics({
        gpu: Math.random() * 80 + 10,
        cpu: Math.random() * 60 + 20,
        memory: Math.random() * 70 + 15,
        latency: Math.random() * 50 + 10
      });
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (value: number, thresholds: [number, number]) => {
    if (value > thresholds[1]) return 'text-destructive';
    if (value > thresholds[0]) return 'text-yellow-500';
    return 'text-green-500';
  };

  const getConnectionStatus = (connected: boolean) => (
    <Badge variant={connected ? "default" : "destructive"} className="text-xs">
      {connected ? "Connected" : "Disconnected"}
    </Badge>
  );

  return (
    <Card className="bg-card/50 backdrop-blur border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-primary" />
          System Status
          <Badge variant="secondary" className="ml-auto">
            <Shield className="h-3 w-3 mr-1" />
            Secure
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* System Metrics */}
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm flex items-center gap-1">
                <Cpu className="h-3 w-3" />
                GPU Usage
              </span>
              <span className={`text-sm font-mono ${getStatusColor(metrics.gpu, [60, 80])}`}>
                {metrics.gpu.toFixed(1)}%
              </span>
            </div>
            <Progress value={metrics.gpu} className="h-2" />
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm flex items-center gap-1">
                <Activity className="h-3 w-3" />
                CPU Usage
              </span>
              <span className={`text-sm font-mono ${getStatusColor(metrics.cpu, [50, 70])}`}>
                {metrics.cpu.toFixed(1)}%
              </span>
            </div>
            <Progress value={metrics.cpu} className="h-2" />
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm">Memory</span>
              <span className={`text-sm font-mono ${getStatusColor(metrics.memory, [60, 80])}`}>
                {metrics.memory.toFixed(1)}%
              </span>
            </div>
            <Progress value={metrics.memory} className="h-2" />
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm">Latency</span>
              <span className={`text-sm font-mono ${getStatusColor(metrics.latency, [30, 50])}`}>
                {metrics.latency.toFixed(0)}ms
              </span>
            </div>
            <Progress value={metrics.latency} max={100} className="h-2" />
          </div>
        </div>

        {/* Connection Status */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium">Device Connections</h4>
          
          <div className="flex items-center justify-between">
            <span className="text-sm flex items-center gap-2">
              <Camera className="h-4 w-4" />
              Camera
            </span>
            {getConnectionStatus(connections.camera)}
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm flex items-center gap-2">
              <Mic className="h-4 w-4" />
              Microphone
            </span>
            {getConnectionStatus(connections.microphone)}
          </div>
          
          <div className="flex items-center justify-between">
            <span className="text-sm flex items-center gap-2">
              <Wifi className="h-4 w-4" />
              Network
            </span>
            {getConnectionStatus(connections.network)}
          </div>
        </div>
        
        <div className="text-xs text-muted-foreground text-center">
          All processing local • No external data transmission
        </div>
      </CardContent>
    </Card>
  );
}