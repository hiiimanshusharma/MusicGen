"use client";

/**
 * Error state components (T080).
 * Consistent error display across all pages with retry and CTA options.
 */

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  showHome?: boolean;
}

export function ErrorState({
  title = "Something went wrong",
  message,
  onRetry,
  showHome = true,
}: ErrorStateProps) {
  return (
    <div className="text-center py-16 px-4 max-w-md mx-auto animate-fade-in">
      <div className="text-5xl mb-4">😔</div>
      <h2 className="text-xl font-display font-bold text-white mb-3">{title}</h2>
      <p className="text-sm text-surface-200 mb-6">{message}</p>
      <div className="flex gap-3 justify-center">
        {onRetry && (
          <button
            onClick={onRetry}
            className="px-5 py-2.5 rounded-full bg-primary-600 text-white text-sm font-medium hover:bg-primary-500 transition-colors"
          >
            🔄 Try Again
          </button>
        )}
        {showHome && (
          <a
            href="/"
            className="px-5 py-2.5 rounded-full bg-surface-700 text-surface-200 text-sm font-medium hover:bg-surface-600 transition-colors"
          >
            Go Home
          </a>
        )}
      </div>
    </div>
  );
}

export function PaymentError({ orderId }: { orderId?: string }) {
  return (
    <ErrorState
      title="Payment Failed"
      message={`Your payment could not be processed.${orderId ? ` Order ${orderId} has been discarded.` : ""} Please try again.`}
    />
  );
}

export function GenerationError({ onRetry }: { onRetry?: () => void }) {
  return (
    <ErrorState
      title="Generation Issue"
      message="We encountered an issue generating your song. Our team has been notified."
      onRetry={onRetry}
    />
  );
}

export function NetworkError({ onRetry }: { onRetry?: () => void }) {
  return (
    <ErrorState
      title="Connection Problem"
      message="Please check your internet connection and try again."
      onRetry={onRetry}
    />
  );
}

export function NotFoundError() {
  return (
    <ErrorState
      title="Page Not Found"
      message="The page you're looking for doesn't exist or has been moved."
      showHome={true}
    />
  );
}
