// 'use client';

// import { useEffect, useRef } from 'react';
// import Waveform from './Waveform';
// import { AudioSegment } from '@/types';

// interface AudioPlayerProps {
//   segments: AudioSegment[];
//   currentTime: number;
//   onTimeUpdate: (time: number) => void;
//   isPlaying: boolean;
//   onPlayPause: () => void;
//   onSeek: (time: number) => void;
//   onBackward: () => void;
//   onForward: () => void;
//   audioRef: React.RefObject<HTMLAudioElement>;
// }

// export default function AudioPlayer({
//   segments,
//   currentTime,
//   onTimeUpdate,
//   isPlaying,
//   onPlayPause,
//   onSeek,
//   onBackward,
//   onForward,
//   audioRef,
// }: AudioPlayerProps) {
//   const waveformRef = useRef<HTMLDivElement>(null);

//   // Sync play/pause state with audio element
//   useEffect(() => {
//     const audio = audioRef.current;
//     if (!audio || segments.length === 0) return;

//     if (isPlaying) {
//       const playPromise = audio.play();
//       if (playPromise) {
//         playPromise.catch((error) => {
//           if (error.name !== 'AbortError') {
//             console.error('Failed to play audio:', error);
//           }
//         });
//       }
//     } else {
//       audio.pause();
//     }
//   }, [isPlaying, segments, audioRef]);

//   const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
//     if (!waveformRef.current || segments.length === 0) return;

//     const rect = waveformRef.current.getBoundingClientRect();
//     const percent = (e.clientX - rect.left) / rect.width;
//     const duration = segments[0].endTime || 0;
//     const seekTime = percent * duration;
//     onSeek(seekTime);
//     if (audioRef.current) {
//       audioRef.current.currentTime = seekTime;
//     }
//   };

//   return (
//     <div className="mt-6">
//       {/* Hidden native audio element — controlled via ref */}
//       {segments.length > 0 && (
//         <audio
//           ref={audioRef}
//           src={segments[0].audioUrl}
//           onTimeUpdate={(e) => onTimeUpdate(e.currentTarget.currentTime)}
//           onEnded={onPlayPause} // toggles isPlaying to false
//           className="hidden"
//         />
//       )}

//       {segments.length === 0 ? (
//         <p className="text-center text-gray-500">No audio generated.</p>
//       ) : (
//         <>
//           <div
//             ref={waveformRef}
//             onClick={handleSeek}
//             className="waveform-container mb-2"
//           >
//          <Waveform
//   currentTime={currentTime}
//   duration={segments[0]?.endTime || 0}
// />
//           </div>

//           <div className="flex items-center justify-between">
//             <div className="flex items-center gap-2">
//               <button onClick={onBackward} className="secondary">
//                 ⏪ 5s
//               </button>
//               <button onClick={onPlayPause} className="primary">
//                 {isPlaying ? '⏸️' : '▶️'}
//               </button>
//               <button onClick={onForward} className="secondary">
//                 ⏩ 5s
//               </button>
//             </div>
//             <div className="text-sm">
//               {formatTime(currentTime)} / {formatTime(segments[0].endTime || 0)}
//             </div>
//           </div>
//         </>
//       )}
//     </div>
//   );
// }

// function formatTime(seconds: number): string {
//   const mins = Math.floor(seconds / 60);
//   const secs = Math.floor(seconds % 60);
//   return `${mins}:${secs.toString().padStart(2, '0')}`;
// }


// src/components/AudioPlayer.tsx
'use client';

import { useEffect, useRef } from 'react';
import Waveform from './Waveform';
import { AudioSegment } from '@/types';

interface AudioPlayerProps {
  segments: AudioSegment[];
  currentTime: number;
  onTimeUpdate: (time: number) => void;
  isPlaying: boolean;
  onPlayPause: () => void;
  onSeek: (time: number) => void;
  onBackward: () => void;
  onForward: () => void;
  audioRef: React.RefObject<HTMLAudioElement>;
}

export default function AudioPlayer({
  segments,
  currentTime,
  onTimeUpdate,
  isPlaying,
  onPlayPause,
  onSeek,
  onBackward,
  onForward,
  audioRef,
}: AudioPlayerProps) {
  const waveformRef = useRef<HTMLDivElement>(null);

  // Sync isPlaying with audio element
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || segments.length === 0) return;

    if (isPlaying) {
      const playPromise = audio.play();
      if (playPromise) {
        playPromise.catch((error) => {
          if (error.name !== 'AbortError') {
            console.error('Playback failed:', error);
          }
        });
      }
    } else {
      audio.pause();
    }
  }, [isPlaying, segments, audioRef]);

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!waveformRef.current || segments.length === 0) return;

    const rect = waveformRef.current.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    const duration = segments[0].endTime || 0;
    const seekTime = percent * duration;
    onSeek(seekTime);
  };

  return (
    <div className="mt-6">
      {segments.length > 0 && (
        <audio
          ref={audioRef}
          src={segments[0].audioUrl}
          onTimeUpdate={(e) => onTimeUpdate(e.currentTarget.currentTime)} // ✅ Correct
          onEnded={onPlayPause}
          className="hidden"
        />
      )}

      {segments.length === 0 ? (
        <p className="text-center text-gray-500">No audio generated.</p>
      ) : (
        <>
          <div
            ref={waveformRef}
            onClick={handleSeek}
            className="waveform-container mb-2"
          >
            <Waveform
              currentTime={currentTime}
              duration={segments[0].endTime || 0}
            />
          </div>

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
              {formatTime(currentTime)} / {formatTime(segments[0].endTime || 0)}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}