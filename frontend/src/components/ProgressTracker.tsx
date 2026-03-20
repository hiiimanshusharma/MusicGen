"use client";

interface ProgressTrackerProps {
  stage: string;
  message: string;
}

const STAGES = [
  { key: "generating_lyrics", label: "Writing Lyrics", icon: "✍️" },
  { key: "lyrics_ready", label: "Lyrics Ready", icon: "📝" },
  { key: "composing_music", label: "Composing Music", icon: "🎵" },
  { key: "completed", label: "Song Ready!", icon: "🎉" },
];

/**
 * Visual progress tracker (FR-034).
 * Shows current stage in the song creation pipeline.
 */
export default function ProgressTracker({ stage, message }: ProgressTrackerProps) {
  const currentIndex = STAGES.findIndex((s) => s.key === stage);
  const isError = stage === "failed" || stage === "refund";

  return (
    <div className="max-w-xl mx-auto">
      {/* Steps */}
      <div className="flex items-center justify-between mb-8">
        {STAGES.map((s, i) => {
          const isActive = i === currentIndex;
          const isCompleted = i < currentIndex;

          return (
            <div key={s.key} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center text-xl transition-all ${
                    isCompleted
                      ? "bg-green-500/20 text-green-400"
                      : isActive
                      ? "bg-primary-600 text-white animate-pulse-slow"
                      : "bg-surface-800 text-surface-200"
                  }`}
                >
                  {isCompleted ? "✓" : s.icon}
                </div>
                <span className={`text-xs mt-2 ${isActive ? "text-primary-400 font-semibold" : "text-surface-200"}`}>
                  {s.label}
                </span>
              </div>

              {/* Connector line */}
              {i < STAGES.length - 1 && (
                <div className={`flex-1 h-0.5 mx-2 ${isCompleted ? "bg-green-500/50" : "bg-surface-700"}`} />
              )}
            </div>
          );
        })}
      </div>

      {/* Status message */}
      <div className={`text-center p-6 rounded-2xl ${isError ? "bg-red-900/20 border border-red-500/30" : "glass"}`}>
        <p className={`text-sm ${isError ? "text-red-400" : "text-surface-200"}`}>{message}</p>

        {stage === "composing_music" && (
          <div className="mt-4">
            <div className="w-full h-1.5 bg-surface-700 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full animate-pulse" style={{ width: "60%" }} />
            </div>
            <p className="text-xs text-surface-200 mt-2">This may take a few minutes…</p>
          </div>
        )}
      </div>
    </div>
  );
}
