interface ErrorBannerProps {
  message: string;
  onDismiss: () => void;
}

export function ErrorBanner({ message, onDismiss }: ErrorBannerProps) {
  return (
    <div className="mb-6 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
      <div className="flex items-start gap-2">
        <span>{message}</span>
      </div>
      <button
        onClick={onDismiss}
        aria-label="Fermer"
        className="shrink-0 rounded-md px-1.5 text-red-500 hover:bg-red-100 dark:text-red-400 dark:hover:bg-red-900/40"
      >
        ✕
      </button>
    </div>
  );
}
