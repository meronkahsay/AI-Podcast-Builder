'use client';

import { useEffect } from 'react';

interface TextEditorProps {
  text: string;
  onChange: (text: string) => void;
  onSelectionChange: () => void;
}

export default function TextEditor({ text, onChange, onSelectionChange }: TextEditorProps) {
  useEffect(() => {
    const handleSelectionChange = () => {
      onSelectionChange();
    };

    document.addEventListener('selectionchange', handleSelectionChange);
    return () => {
      document.removeEventListener('selectionchange', handleSelectionChange);
    };
  }, [onSelectionChange]);

  return (
    <textarea
      id="text-editor"
      value={text}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Write your podcast script here..."
      rows={8}
      className="w-full p-4 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
    />
  );
}