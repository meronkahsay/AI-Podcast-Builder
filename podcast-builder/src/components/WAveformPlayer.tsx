// src/components/WaveformPlayer.tsx
'use client';

import { useEffect, useRef } from 'react';
import WaveSurfer from 'wavesurfer.js';

interface WaveformPlayerProps {
  audioUrl: string;
  currentTime: number;
  onTimeUpdate: (time: number) => void;
  isPlaying: boolean;
  onPlayPause: () => void;
  onSeek: (time: number) => void;
  onBackward: () => void;
  onForward: () => void;
}

export default function WaveformPlayer({
  audioUrl,
  currentTime,
  onTimeUpdate,
  isPlaying,
  onPlayPause,
  onSeek,
  onBackward,
  onForward,
}: WaveformPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const wavesurferRef = useRef<WaveSurfer | null>(null);

 useEffect(() => {
  if (!containerRef.current || !audioUrl) return;

  const wavesurfer = WaveSurfer.create({
    container: containerRef.current,
    waveColor: '#FF8C00',
    progressColor: '#FF8C00',
    cursorColor: 'red',
    barWidth: 2,
    barGap: 1,
    height: 60,
    hideScrollbar: true,
  });

  wavesurfer.load(audioUrl);

  wavesurfer.on('ready', () => {
    const duration = wavesurfer.getDuration();
    // Optional: update parent if needed
  });

  wavesurfer.on('audioprocess', () => {
    onTimeUpdate(wavesurfer.getCurrentTime());
  });

  wavesurfer.on('finish', () => {
    onPlayPause();
  });

  wavesurferRef.current = wavesurfer;

  return () => {
    wavesurfer.destroy();
  };
}, [audioUrl]);

  useEffect(() => {
    if (wavesurferRef.current) {
      if (isPlaying) {
        wavesurferRef.current.play();
      } else {
        wavesurferRef.current.pause();
      }
    }
  }, [isPlaying]);

 useEffect(() => {
  if (wavesurferRef.current && isFinite(currentTime)) {
    const duration = wavesurferRef.current.getDuration();
    // Only seek if duration is valid (> 0)
    if (duration > 0) {
      const progress = currentTime / duration;
      // Ensure progress is between 0 and 1
      const clampedProgress = Math.max(0, Math.min(1, progress));
      wavesurferRef.current.seekTo(clampedProgress);
    }
  }
}, [currentTime]);

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
  if (!wavesurferRef.current) return;

  const rect = containerRef.current?.getBoundingClientRect();
  if (!rect) return;

  const percent = (e.clientX - rect.left) / rect.width;
  const duration = wavesurferRef.current.getDuration();
  const time = percent * duration;

  onSeek(time); // 👈 This tells parent to update currentTime
  wavesurferRef.current.seekTo(percent); // 👈 This moves the playhead
};

  return (
    <div className="mt-6">
      <div
        ref={containerRef}
        onClick={handleSeek}
        className="waveform-container mb-2 cursor-pointer"
      />
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button onClick={onBackward} className="secondary">
            ⏪ 5s
          </button>
          <button onClick={onPlayPause} className="primary">
            {isPlaying ? '⏸️' : '▶️'}
          </button>
          <button onClick={onForward} className="secondary">
            ⏩ 5s
          </button>
        </div>
        <div className="text-sm">
          {formatTime(currentTime)} / {formatTime(wavesurferRef.current?.getDuration() || 0)}
        </div>
      </div>
    </div>
  );
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}