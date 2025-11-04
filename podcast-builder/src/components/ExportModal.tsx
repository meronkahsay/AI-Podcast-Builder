interface ExportModalProps {
  filename: string;
  onFilenameChange: (name: string) => void;
  onExport: () => void;
  onClose: () => void;
}

export default function ExportModal({
  filename,
  onFilenameChange,
  onExport,
  onClose,
}: ExportModalProps) {
  return (
    <div className="modal">
      <div className="modal-content">
        <h2 className="text-xl font-bold mb-4">Export Audio</h2>
        <div className="mb-4">
          <label className="block mb-2">Filename:</label>
          <input
            type="text"
            value={filename}
            onChange={(e) => onFilenameChange(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded"
          />
        </div>
        <div className="text-xs text-gray-500 mb-4">
          Only supports WAV encoding.
        </div>
        <div className="flex gap-2">
          <button onClick={onExport} className="primary">
            Download
          </button>
          <button onClick={onClose} className="secondary">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}