// src/components/Waveform.tsx
'use client';

import { useEffect, useRef } from 'react';

interface WaveformProps {
  currentTime: number;
  duration: number;
}

export default function Waveform({ currentTime, duration }: WaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);

  // Generate a realistic-looking waveform (static for now, but animated playhead)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    // Create a "realistic" waveform pattern (like voice/speech)
    const samples = 800; // match canvas width
    const wave = new Float32Array(samples);
    
    // Simulate speech-like waveform (peaks and valleys)
    for (let i = 0; i < samples; i++) {
      // Base wave
      let base = Math.sin(i * 0.05) * 0.5;
      
      // Add noise to simulate voice
      let noise = (Math.random() - 0.5) * 0.2;
      
      // Emphasize some sections to look like words
      let emphasis = Math.sin(i * 0.01) * 0.3;
      
      wave[i] = base + noise + emphasis;
    }

    // Draw the waveform
    ctx.strokeStyle = '#FF8C00'; // Orange
    ctx.lineWidth = 2;
    ctx.beginPath();
    const sliceWidth = width / wave.length;
    let x = 0;
    for (let i = 0; i < wave.length; i++) {
      const v = wave[i] * height * 0.3; // Scale down
      const y = height / 2 + v;
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
      x += sliceWidth;
    }
    ctx.stroke();

    // Draw playhead
    if (duration > 0) {
      const playheadX = (currentTime / duration) * width;
      ctx.fillStyle = 'red';
      ctx.fillRect(playheadX - 1, 0, 2, height);
    }
  }, [currentTime, duration]);

  return (
    <canvas
      ref={canvasRef}
      width={800}
      height={60}
      className="w-full h-full"
    />
  );
}