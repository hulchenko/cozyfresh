"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Booking page error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-dark-bg flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        <h2 className="text-2xl font-bold text-light-text mb-4">
          Something went wrong
        </h2>
        <p className="text-light-muted mb-6">
          We encountered an error loading the booking form.
        </p>
        <button
          onClick={reset}
          className="px-6 py-3 bg-neon-mint-500 text-dark-bg font-semibold rounded-lg hover:bg-neon-mint-400 transition-colors"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
