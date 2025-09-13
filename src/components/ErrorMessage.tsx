// MARK: src/components/ErrorMessage.tsx
import React from "react";

interface ErrorMessageProps {
  error: string;
  onRetry?: () => void;
  loading?: boolean;
}

const ErrorMessage: React.FC<ErrorMessageProps> = ({ error, onRetry, loading = false }) => {
  return (
    <div className="bg-red-900/30 border border-red-700 text-red-300 rounded-lg p-4">
      <p className="font-semibold">Error</p>
      <p className="text-sm mt-1">{error}</p>
      {onRetry && (
        <button onClick={onRetry} disabled={loading} className="mt-3 px-4 py-2 text-sm bg-red-700 hover:bg-red-600 disabled:opacity-50 rounded-lg text-white transition">
          {loading ? "Retrying…" : "Retry"}
        </button>
      )}
    </div>
  );
};

export default ErrorMessage;
