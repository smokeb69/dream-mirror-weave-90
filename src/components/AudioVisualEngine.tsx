import { useState, useRef, useCallback } from 'react';
import { toast } from 'sonner';

interface AudioVisualSettings {
  videoEffects: {
    colorize: boolean;
    upscale: boolean;
    denoising: number;
    sharpness: number;
    saturation: number;
    advancedMode: string;
  };
  audioEffects: {
    normalize: boolean;
    bass: number;
    treble: number;
    clarity: number;
    spatialAudio: boolean;
  };
}

export class AudioVisualEngine {
  private audioContext: AudioContext | null = null;
  private mediaRecorder: MediaRecorder | null = null;
  private recordedChunks: Blob[] = [];

  constructor() {
    this.initializeAudioContext();
  }

  private async initializeAudioContext() {
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch (error) {
      console.error('Failed to initialize audio context:', error);
    }
  }

  public async processVideoWithAudio(
    videoFile: File,
    settings: AudioVisualSettings,
    onProgress: (progress: number) => void
  ): Promise<Blob> {
    return new Promise(async (resolve, reject) => {
      try {
        const video = document.createElement('video');
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        if (!ctx) {
          throw new Error('Failed to create canvas context');
        }

        // Load video
        const videoUrl = URL.createObjectURL(videoFile);
        video.src = videoUrl;
        video.crossOrigin = 'anonymous';
        
        await new Promise((videoResolve, videoReject) => {
          video.onloadedmetadata = () => {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            videoResolve(true);
          };
          video.onerror = videoReject;
        });

        // Setup audio processing
        let audioSource: MediaElementAudioSourceNode | null = null;
        let audioDestination: MediaStreamAudioDestinationNode | null = null;
        
        if (this.audioContext) {
          audioSource = this.audioContext.createMediaElementSource(video);
          audioDestination = this.audioContext.createMediaStreamDestination();
          
          // Apply audio effects
          this.setupAudioEffects(audioSource, audioDestination, settings.audioEffects);
        }

        // Setup canvas stream for video
        const canvasStream = canvas.captureStream(30);
        
        // Combine video and audio streams
        let finalStream = canvasStream;
        if (audioDestination) {
          const audioTrack = audioDestination.stream.getAudioTracks()[0];
          if (audioTrack) {
            finalStream = new MediaStream([
              ...canvasStream.getVideoTracks(),
              audioTrack
            ]);
          }
        }

        // Setup media recorder
        this.recordedChunks = [];
        const options = { mimeType: 'video/webm;codecs=vp9,opus' };
        this.mediaRecorder = new MediaRecorder(finalStream, options);
        
        this.mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            this.recordedChunks.push(event.data);
          }
        };

        this.mediaRecorder.onstop = () => {
          const finalBlob = new Blob(this.recordedChunks, { type: 'video/webm' });
          URL.revokeObjectURL(videoUrl);
          resolve(finalBlob);
        };

        // Start recording
        this.mediaRecorder.start(100);
        video.play();

        // Process video frames
        const processFrame = () => {
          if (video.ended || video.paused) {
            this.mediaRecorder?.stop();
            return;
          }

          // Draw current frame
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          
          // Apply visual effects
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          this.applyVisualEffects(imageData.data, settings.videoEffects);
          ctx.putImageData(imageData, 0, 0);

          // Update progress
          const progress = (video.currentTime / video.duration) * 100;
          onProgress(progress);

          requestAnimationFrame(processFrame);
        };

        video.addEventListener('play', () => {
          processFrame();
        });

        // Ensure video plays to the end
        video.addEventListener('ended', () => {
          setTimeout(() => {
            this.mediaRecorder?.stop();
          }, 100);
        });

      } catch (error) {
        reject(error);
      }
    });
  }

  private setupAudioEffects(
    source: MediaElementAudioSourceNode,
    destination: MediaStreamAudioDestinationNode,
    effects: AudioVisualSettings['audioEffects']
  ) {
    if (!this.audioContext) return;

    let currentNode: AudioNode = source;

    // Bass enhancement
    if (effects.bass > 0) {
      const bassFilter = this.audioContext.createBiquadFilter();
      bassFilter.type = 'lowshelf';
      bassFilter.frequency.value = 200;
      bassFilter.gain.value = effects.bass * 0.3;
      currentNode.connect(bassFilter);
      currentNode = bassFilter;
    }

    // Treble enhancement
    if (effects.treble > 0) {
      const trebleFilter = this.audioContext.createBiquadFilter();
      trebleFilter.type = 'highshelf';
      trebleFilter.frequency.value = 4000;
      trebleFilter.gain.value = effects.treble * 0.3;
      currentNode.connect(trebleFilter);
      currentNode = trebleFilter;
    }

    // Clarity enhancement
    if (effects.clarity > 0) {
      const compressor = this.audioContext.createDynamicsCompressor();
      compressor.threshold.value = -30;
      compressor.knee.value = 40;
      compressor.ratio.value = 12;
      compressor.attack.value = 0.003;
      compressor.release.value = 0.25;
      currentNode.connect(compressor);
      currentNode = compressor;
    }

    // Spatial audio (simple reverb)
    if (effects.spatialAudio) {
      const convolver = this.audioContext.createConvolver();
      // Create impulse response for reverb
      this.createReverbImpulse(convolver);
      
      const reverbGain = this.audioContext.createGain();
      reverbGain.gain.value = 0.3;
      
      currentNode.connect(convolver);
      convolver.connect(reverbGain);
      reverbGain.connect(destination);
      
      // Direct signal
      const directGain = this.audioContext.createGain();
      directGain.gain.value = 0.7;
      currentNode.connect(directGain);
      directGain.connect(destination);
    } else {
      currentNode.connect(destination);
    }
  }

  private createReverbImpulse(convolver: ConvolverNode) {
    if (!this.audioContext) return;
    
    const length = this.audioContext.sampleRate * 2; // 2 seconds
    const impulse = this.audioContext.createBuffer(2, length, this.audioContext.sampleRate);
    
    for (let channel = 0; channel < 2; channel++) {
      const channelData = impulse.getChannelData(channel);
      for (let i = 0; i < length; i++) {
        channelData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2);
      }
    }
    
    convolver.buffer = impulse;
  }

  private applyVisualEffects(data: Uint8ClampedArray, effects: AudioVisualSettings['videoEffects']): void {
    for (let i = 0; i < data.length; i += 4) {
      let r = data[i];
      let g = data[i + 1];
      let b = data[i + 2];
      const a = data[i + 3];
      
      // Apply advanced visual modes with dramatic effects
      if (effects.advancedMode && effects.advancedMode !== "none") {
        switch (effects.advancedMode) {
          case "ultraviolet":
            // Extreme UV spectrum simulation
            const uvLum = 0.299 * r + 0.587 * g + 0.114 * b;
            r = Math.min(255, uvLum * 0.2 + 200); // Intense purple
            g = Math.min(255, uvLum * 0.4 + 120); // Purple-blue
            b = Math.min(255, uvLum * 2.0 + 80);  // Vibrant blue
            break;
            
          case "hyperviolet":
            // Psychedelic color transformation
            const phase = (i / 4) * 0.01;
            r = Math.min(255, Math.abs(Math.sin(phase) * 255));
            g = Math.min(255, Math.abs(Math.cos(phase * 1.5) * 255));
            b = Math.min(255, Math.abs(Math.sin(phase * 2) * 255));
            break;
            
          case "infrared":
            // Thermal vision effect
            const temp = (r + g + b) / 3;
            if (temp < 85) {
              r = 0; g = 0; b = Math.min(255, temp * 3);
            } else if (temp < 170) {
              r = Math.min(255, (temp - 85) * 3);
              g = 0; b = 255 - Math.min(255, (temp - 85) * 3);
            } else {
              r = 255; g = Math.min(255, (temp - 170) * 3); b = 0;
            }
            break;
            
          case "xray":
            // X-ray effect with bone-like appearance
            const xrayLum = 255 - (0.299 * r + 0.587 * g + 0.114 * b);
            r = Math.min(255, xrayLum * 0.8 + 40);
            g = Math.min(255, xrayLum * 0.9 + 60);
            b = Math.min(255, xrayLum * 1.1 + 80);
            break;
            
          case "psychovisual":
            // Brain-optimized enhanced contrast
            const intensity = (r + g + b) / 765;
            const boost = Math.sin(intensity * Math.PI) * 100;
            r = Math.min(255, Math.max(0, r + boost));
            g = Math.min(255, Math.max(0, g + boost * 0.8));
            b = Math.min(255, Math.max(0, b + boost * 1.2));
            break;
        }
      }
      
      // Apply standard enhancements
      if (effects.colorize) {
        const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
        r = Math.min(255, luminance * 1.6 + 60);
        g = Math.min(255, luminance * 1.4 + 40);
        b = Math.min(255, luminance * 1.9 + 80);
      }
      
      // Enhanced saturation
      if (effects.saturation > 0) {
        const factor = effects.saturation / 100;
        const avg = (r + g + b) / 3;
        const boost = 1 + factor * 2; // Double the effect
        r = Math.min(255, Math.max(0, avg + (r - avg) * boost));
        g = Math.min(255, Math.max(0, avg + (g - avg) * boost));
        b = Math.min(255, Math.max(0, avg + (b - avg) * boost));
      }
      
      // Sharpness enhancement
      if (effects.sharpness > 0) {
        const factor = effects.sharpness / 100;
        const intensity = factor * 1.2;
        r = Math.min(255, Math.max(0, r * (1 + intensity) + factor * 40));
        g = Math.min(255, Math.max(0, g * (1 + intensity) + factor * 40));
        b = Math.min(255, Math.max(0, b * (1 + intensity) + factor * 40));
      }
      
      data[i] = Math.round(r);
      data[i + 1] = Math.round(g);
      data[i + 2] = Math.round(b);
      data[i + 3] = a;
    }
  }

  public destroy() {
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
    this.mediaRecorder = null;
    this.recordedChunks = [];
  }
}

// Singleton instance
export const audioVisualEngine = new AudioVisualEngine();