// src/types/index.ts
export interface AudioSegment {
  id: string;
  text: string;
  audioUrl: string;
  startTime: number; // in seconds
  endTime: number;   // <-- this is what’s missing!
}