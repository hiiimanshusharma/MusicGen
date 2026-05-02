"use client";

import { PenLine, FileText, Music, CheckCircle2 } from "lucide-react";

interface ProgressTrackerProps {
  stage: string;
  message: string;
}

const STAGES = [
  { key: "generating_lyrics", label: "Writing Lyrics", Icon: PenLine },
  { key: "lyrics_ready", label: "Lyrics Ready", Icon: FileText },
  { key: "composing_music", label: "Composing Music", Icon: Music },
  { key: "completed", label: "Song Ready!", Icon: CheckCircle2 },
];

/**
 * Visual progress tracker (FR-034).
 * Shows current stage in the song creation pipeline.
 */
export default function ProgressTracker({
  stage,
  message,
}: ProgressTrackerProps) {
  const currentIndex = STAGES.findIndex((s) => s.key === stage);
  const isError = stage === "failed" || stage === "refund";

  return (
    <div className="max-w-xl mx-auto">
      {/* Steps */}
      <div className="flex items-center justify-between mb-8">
        {STAGES.map((s, i) => {
          const isActive = i === currentIndex;
          const isCompleted = i < currentIndex;
          const Icon = s.Icon;

          return (
            <div key={s.key} className="flex items-center flex-1">
              <div className="flex flex-col items-center">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${
                    isCompleted
                      ? "bg-emerald-500/15 text-emerald-400"
                      : isActive
                      ? "bg-accent-500 text-surface-950 animate-pulse-slow"
                      : "bg-surface-800 text-surface-500"
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="w-5 h-5" strokeWidth={2} />
                  ) : (
                    <Icon className="w-5 h-5" strokeWidth={1.5} />
                  )}
                </div>
                <span
                  className={`text-xs mt-2 ${
                    isActive
                      ? "text-accent-500 font-semibold"
                      : "text-surface-500"
                  }`}
                >
                  {s.label}
                </span>
              </div>

              {/* Connector line */}
              {i < STAGES.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-2 transition-colors duration-300 ${
                    isCompleted ? "bg-emerald-500/40" : "bg-surface-700"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Status message */}
      <div
        className={`text-center p-6 rounded-2xl ${
          isError ? "bg-red-900/20 border border-red-500/30" : "glass"
        }`}
      >
        <p
          className={`text-sm ${
            isError ? "text-red-400" : "text-surface-300"
          }`}
        >
          {message}
        </p>

        {stage === "composing_music" && (
          <div className="mt-4">
            <div className="w-full h-1.5 bg-surface-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-accent-500 rounded-full animate-pulse"
                style={{ width: "60%" }}
              />
            </div>
            <p className="text-xs text-surface-500 mt-2">
              This may take a few minutes…
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
