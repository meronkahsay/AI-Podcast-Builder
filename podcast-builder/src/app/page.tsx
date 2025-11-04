'use client';

import { useState, useRef, useEffect } from 'react';
import TextEditor from '@/components/TextEditor';
import AudioPlayer from '@/components/AudioPlayer';
import { generateAudio , regenerateAudio } from '@/utilis/elevenlabs';
import RegenerationModal from '@/components/RegenerationModalProps';
import { saveAs } from 'file-saver';
import { v4 as uuidv4 } from 'uuid';
import useUndoRedo from '@/hooks/useUndoRedo';
import ExportModal from '@/components/ExportModal';

import { AudioSegment } from '@/types';
import WaveformPlayer from '@/components/WAveformPlayer';

interface HistoryState {
  text: string;
  segments: AudioSegment[];
  currentTime: number;
}


export default function Home() {
  const [text, setText] = useState<string>('');
  const [segments, setSegments] = useState<AudioSegment[]>([]);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [selectedText, setSelectedText] = useState<string>('');
  const [selectionRange, setSelectionRange] = useState<{ start: number; end: number } | null>(null);
  const [showExportModal, setShowExportModal] = useState<boolean>(false);
  const [showRegenModal, setShowRegenModal] = useState<boolean>(false);
  const [regeneratedAudioUrl, setRegeneratedAudioUrl] = useState<string | null>(null);
  const [filename, setFilename] = useState<string>('Episode_1');
 const audioRef = useRef<HTMLAudioElement>(null);

  const { undo, redo, canUndo, canRedo, addState, resetHistory } = useUndoRedo<HistoryState>();

  const saveState = () => {
    addState({
      text,
      segments,
      currentTime,
    });
  };


  const loadState = (state: HistoryState) => {
    setText(state.text);
    setSegments(state.segments);
    setCurrentTime(state.currentTime);
  };

  // Generate full audio
 const handleGenerate = async () => {
  const trimmed = text.trim();
  if (!trimmed) return;
console.log('Generating audio for:', trimmed);
console.log('API Key present?', !!process.env.NEXT_PUBLIC_ELEVEN_LABS_API_KEY);
  setIsGenerating(true);
  try {
    const audioUrl = await generateAudio(trimmed);
    const newSegment: AudioSegment = {
      id: uuidv4(),
      text: trimmed,
      audioUrl,
      startTime: 0,
      endTime: 0,
    };
    setSegments([newSegment]);
    setCurrentTime(0);
    saveState();

    // 👇 Auto-play after generation (user just clicked "Generate" → allowed!)
    if (audioRef.current) {
      audioRef.current.src = audioUrl;
      const playPromise = audioRef.current.play();
      if (playPromise) {
        playPromise.catch((e) => {
          if (e.name !== 'AbortError') {
            console.error('Playback failed:', e);
          }
        });
      }
      setIsPlaying(true);
    }
  } catch (error) {
    console.error('Generate failed:', error);
    alert('Failed to generate audio. Check console for details.');
  } finally {
    setIsGenerating(false);
  }
};

  // Handle selection for partial regeneration
  const handleTextSelect = () => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) {
      setSelectedText('');
      setSelectionRange(null);
      return;
    }

    const range = selection.getRangeAt(0);
    const selectedTextContent = selection.toString().trim();
    if (!selectedTextContent) {
      setSelectedText('');
      setSelectionRange(null);
      return;
    }

    const container = document.getElementById('text-editor');
    if (!container) return;

    const startOffset = range.startOffset;
    const endOffset = range.endOffset;

    setSelectedText(selectedTextContent);
    setSelectionRange({ start: startOffset, end: endOffset });
  };

  // Regenerate selected part
  const handleRegenerateSelection = async () => {
    if (!selectionRange || !selectedText) return;

    setIsGenerating(true);
    try {
      const newAudioUrl = await regenerateAudio(selectedText);
      setRegeneratedAudioUrl(newAudioUrl);
      setShowRegenModal(true);
    } catch (error) {
      console.error('Error regenerating audio:', error);
      alert('Failed to regenerate audio. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Apply regenerated audio to selected segment
  const applyRegeneration = () => {
    if (!regeneratedAudioUrl || !selectionRange) return;

    const newSegments = [...segments];
    const segmentIndex = newSegments.findIndex(seg => seg.text.includes(selectedText));

    if (segmentIndex !== -1) {
      const oldSegment = newSegments[segmentIndex];
      const newText = oldSegment.text.substring(0, selectionRange.start) +
                      selectedText +
                      oldSegment.text.substring(selectionRange.end);

      const newSegment: AudioSegment = {
        ...oldSegment,
        text: newText,
        audioUrl: regeneratedAudioUrl,
      };

      newSegments[segmentIndex] = newSegment;
      setSegments(newSegments);
      saveState();
    }

    setShowRegenModal(false);
    setRegeneratedAudioUrl(null);
    setSelectedText('');
    setSelectionRange(null);
  };

  // Export audio as WAV
  const handleExport = async () => {
    if (segments.length === 0) return;

    const audioBlob = await fetch(segments[0].audioUrl).then(r => r.blob());
    const wavBlob = await convertToWav(audioBlob);
    saveAs(wavBlob, `${filename}.wav`);
    setShowExportModal(false);
  };

  // Convert MP3 to WAV (if needed)
  const convertToWav = async (blob: Blob): Promise<Blob> => {
    // For simplicity, we assume ElevenLabs returns WAV or we use a converter.
    // In real app, you might need to convert MP3 to WAV using a library like lamejs or server-side.
    // Since ElevenLabs supports WAV output, we'll request WAV directly.
    // But if you get MP3, here's a placeholder:

    // If you need conversion, use a service or library like:
    // https://github.com/zhuker/lamejs (client-side MP3 encoding)
    // Or just rename if it's already WAV.

    // For now, we'll assume it's already WAV or we don't convert.
    return blob;
  };

  // Play selected text only
  const playSelectedText = () => {
    if (!selectionRange || !segments.length) return;

    const segment = segments[0]; // assuming single segment for now
    const words = segment.text.split(/\s+/);
    let startIndex = 0;
    let endIndex = words.length;

    // Find word indices for selection
    let currentPos = 0;
    for (let i = 0; i < words.length; i++) {
      const wordStart = currentPos;
      const wordEnd = currentPos + words[i].length;
      if (wordStart <= selectionRange.start && wordEnd >= selectionRange.start) {
        startIndex = i;
      }
      if (wordStart <= selectionRange.end && wordEnd >= selectionRange.end) {
        endIndex = i + 1;
        break;
      }
      currentPos += words[i].length + 1; // +1 for space
    }

    // Calculate start time based on word position (approximate)
    const durationPerWord = segment.endTime / words.length;
    const startTime = startIndex * durationPerWord;
    const endTime = endIndex * durationPerWord;

    if (audioRef.current) {
      audioRef.current.currentTime = startTime;
      audioRef.current.play();
      // Stop at endTime
      const timer = setInterval(() => {
        if (audioRef.current && audioRef.current.currentTime >= endTime) {
          audioRef.current.pause();
          clearInterval(timer);
        }
      }, 100);
    }
  };


  const highlightText = (time: number) => {
    if (!segments.length) return;

    const segment = segments[0];
    const words = segment.text.split(/\s+/);
    const durationPerWord = segment.endTime / words.length;

    const wordIndex = Math.floor(time / durationPerWord);
    const highlightedWords = words.map((word, index) =>
      index === wordIndex ? `<span class="word-highlight">${word}</span>` : word
    );


  };

  useEffect(() => {
    if (segments.length > 0 && segments[0].audioUrl) {
      const audio = new Audio(segments[0].audioUrl);
      audio.addEventListener('loadedmetadata', () => {
        const duration = audio.duration;
        setSegments(prev => prev.map(seg => ({ ...seg, endTime: duration })));
      });
    }
  }, [segments]);

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Podcast Builder</h1>

      <TextEditor
        text={text}
        onChange={setText}
        onSelectionChange={handleTextSelect}
      />

      <div className="mt-4 flex gap-2">
        <button
          onClick={handleGenerate}
          disabled={isGenerating}
          className={`primary ${isGenerating ? 'opacity-50' : ''}`}
        >
          {isGenerating ? 'Generating...' : 'Generate'}
        </button>
        {selectionRange && (
          <button
            onClick={handleRegenerateSelection}
            className="secondary"
          >
            Regenerate Selection
          </button>
        )}
        {selectionRange && (
          <button
            onClick={playSelectedText}
            className="secondary"
          >
            Play Selected
          </button>
        )}
        <button
          onClick={() => setShowExportModal(true)}
          disabled={segments.length === 0}
          className={`secondary ${segments.length === 0 ? 'opacity-50' : ''}`}
        >
          Export
        </button>
        <button
          onClick={undo}
          disabled={!canUndo}
          className={`secondary ${!canUndo ? 'opacity-50' : ''}`}
        >
          Undo
        </button>
        <button
          onClick={redo}
          disabled={!canRedo}
          className={`secondary ${!canRedo ? 'opacity-50' : ''}`}
        >
          Redo
        </button>
      </div>

{segments.length > 0 && segments[0].audioUrl && (
  <WaveformPlayer
    audioUrl={segments[0].audioUrl}
    
    currentTime={currentTime}
    onTimeUpdate={setCurrentTime}
    isPlaying={isPlaying}
    onPlayPause={() => setIsPlaying(!isPlaying)}
    onSeek={setCurrentTime}
    onBackward={() => setCurrentTime(Math.max(0, currentTime - 5))}
    onForward={() => {
      const duration = segments[0]?.endTime || 0;
      setCurrentTime(Math.min(duration, currentTime + 5));
    }}
  />
)}

      {showExportModal && (
        <ExportModal
          filename={filename}
          onFilenameChange={setFilename}
          onExport={handleExport}
          onClose={() => setShowExportModal(false)}
        />
      )}

      {showRegenModal && (
        <RegenerationModal
          originalText={selectedText}
          regeneratedAudioUrl={regeneratedAudioUrl}
          onApply={applyRegeneration}
          onCancel={() => {
            setShowRegenModal(false);
            setRegeneratedAudioUrl(null);
          }}
        />
      )}
    </div>
  );
}