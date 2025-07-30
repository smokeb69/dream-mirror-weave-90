import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Clock, CheckCircle, XCircle, Play, Trash2, Download } from 'lucide-react';
import { useVideoProcessing } from './VideoProcessingEngine';

interface ProcessingJob {
  id: string;
  fileName: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  estimatedTime: string;
  startTime: string;
  enhancementTypes: string[];
  outputUrl?: string;
}

export const ProcessingQueue = () => {
  const { jobs, downloadVideo, removeJob, updateJobs } = useVideoProcessing();

  useEffect(() => {
    // Update jobs every second
    const interval = setInterval(updateJobs, 1000);
    return () => clearInterval(interval);
  }, [updateJobs]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'processing':
        return <Play className="h-4 w-4 text-blue-500" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-yellow-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      completed: 'default',
      processing: 'secondary',
      pending: 'outline',
      failed: 'destructive'
    } as const;

    return (
      <Badge variant={variants[status as keyof typeof variants]}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const handleRemoveJob = (jobId: string) => {
    removeJob(jobId);
  };

  const handleDownloadJob = (jobId: string) => {
    downloadVideo(jobId);
  };

  return (
    <Card className="bg-card/50 backdrop-blur border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            Processing Queue
          </div>
          <Badge variant="secondary" className="text-xs">
            {jobs.length} jobs
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {jobs.length === 0 ? (
          <div className="text-center py-8">
            <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">
              No processing jobs in queue
            </p>
          </div>
        ) : (
          jobs.map((job) => (
            <Card key={job.id} className="border-muted/20">
              <CardContent className="p-4">
                <div className="space-y-3">
                  {/* Job Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(job.status)}
                      <span className="font-medium text-sm truncate max-w-48">
                        {job.fileName}
                      </span>
                    </div>
                    {getStatusBadge(job.status)}
                  </div>

                  {/* Enhancement Types */}
                  <div className="flex flex-wrap gap-1">
                    {job.enhancementTypes.map((type, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {type}
                      </Badge>
                    ))}
                  </div>

                  {/* Progress */}
                  {job.status === 'processing' && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Progress: {job.progress}%</span>
                        <span>ETA: {job.estimatedTime}</span>
                      </div>
                      <Progress value={job.progress} className="h-2" />
                    </div>
                  )}

                  {/* Job Info */}
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Started: {job.startTime}</span>
                    
                    <div className="flex items-center gap-1">
                      {job.status === 'completed' && (
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-6 w-6 p-0"
                          onClick={() => handleDownloadJob(job.id)}
                        >
                          <Download className="h-3 w-3" />
                        </Button>
                      )}
                      {job.status !== 'processing' && (
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
                          onClick={() => handleRemoveJob(job.id)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </CardContent>
    </Card>
  );
};