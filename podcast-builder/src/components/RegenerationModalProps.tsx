interface RegenerationModalProps {
  originalText: string;
  regeneratedAudioUrl: string | null;
  onApply: () => void;
  onCancel: () => void;
}

export default function RegenerationModal({
  originalText,
  regeneratedAudioUrl,
  onApply,
  onCancel,
}: RegenerationModalProps) {
  return (
    <div className="modal">
      <div className="modal-content">
        <h2 className="text-xl font-bold mb-4">Regenerate Selection</h2>
        <div className="mb-4">
          <p className="font-semibold">Original:</p>
          <p className="bg-gray-100 p-2 rounded">{originalText}</p>
        </div>
        {regeneratedAudioUrl && (
          <div className="mb-4">
            <p className="font-semibold">Regenerated Audio:</p>
            <audio controls src={regeneratedAudioUrl} className="w-full" />
          </div>
        )}
        <div className="flex gap-2">
          <button onClick={onApply} className="primary">
            Apply Regeneration
          </button>
          <button onClick={onCancel} className="secondary">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}