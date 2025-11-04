import { useState } from 'react';

interface UseUndoRedo<T> {
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  addState: (state: T) => void;
  resetHistory: () => void;
}

export default function useUndoRedo<T>(initialState?: T): UseUndoRedo<T> {
  const [history, setHistory] = useState<T[]>(initialState ? [initialState] : []);
  const [currentIndex, setCurrentIndex] = useState(0);

  const undo = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const redo = () => {
    if (currentIndex < history.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const addState = (state: T) => {
    const newHistory = history.slice(0, currentIndex + 1);
    newHistory.push(state);
    if (newHistory.length > 15) {
      newHistory.shift();
    }
    setHistory(newHistory);
    setCurrentIndex(newHistory.length - 1);
  };

  const resetHistory = () => {
    setHistory(initialState ? [initialState] : []);
    setCurrentIndex(0);
  };

  return {
    undo,
    redo,
    canUndo: currentIndex > 0,
    canRedo: currentIndex < history.length - 1,
    addState,
    resetHistory,
  };
}