"use client";

import AudioPlayer from "./AudioPlayer";

interface Version {
  version_label: string;
  mp3_url: string;
  generation_round: number;
}

interface SongDeliveryProps {
  orderId: string;
  songTitle: string;
  versions: Version[];
  onRegenerateMusic?: () => void;
  onToggleVisibility?: (isPublic: boolean) => void;
  isPublic?: boolean;
}

/**
 * Song delivery component (FR-019, FR-020, FR-021, FR-026, FR-027).
 * - Displays 2 versions (A, B) side by side
 * - Download MP3 buttons (no watermark per FR-026)
 * - "Not Happy?" regeneration option (FR-021)
 * - Public visibility toggle (FR-027)
 * - Ownership notice (FR-029)
 */
export default function SongDelivery({
  orderId,
  songTitle,
  versions,
  onRegenerateMusic,
  onToggleVisibility,
  isPublic = false,
}: SongDeliveryProps) {
  return (
    <div className="max-w-3xl mx-auto">
      {/* Success header */}
      <div className="text-center mb-10">
        <div className="text-5xl mb-4">🎉</div>
        <h2 className="text-3xl font-display font-bold text-white mb-2">
          Your Song is Ready!
        </h2>
        <p className="text-lg gradient-text font-display font-semibold">
          {songTitle}
        </p>
      </div>

      {/* Audio versions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {versions.map((v) => (
          <div key={v.version_label} className="glass rounded-2xl p-6 card-hover">
            <div className="flex items-center justify-between mb-4">
              <span className="px-3 py-1 rounded-full bg-primary-600/20 text-primary-400 text-sm font-semibold">
                Version {v.version_label}
              </span>
              {v.generation_round > 1 && (
                <span className="text-xs text-surface-200">Round {v.generation_round}</span>
              )}
            </div>

            <AudioPlayer src={v.mp3_url} title={`${songTitle} — Version ${v.version_label}`} />

            <a
              href={`/api/orders/${orderId}/versions/${v.version_label}/download`}
              className="block w-full mt-4 py-3 rounded-xl bg-surface-700 text-white text-sm font-medium text-center hover:bg-surface-600 transition-colors"
            >
              ⬇️ Download MP3
            </a>
          </div>
        ))}
      </div>

      {/* Ownership notice (FR-029) */}
      <div className="glass rounded-xl p-4 mb-8 text-center">
        <p className="text-sm text-surface-200">
          🏆 <strong className="text-white">You own this song.</strong> Personal use, commercial use, royalty-free, worldwide — it&apos;s yours forever.
        </p>
      </div>

      {/* Actions row */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        {/* Public toggle (FR-027) */}
        <button
          onClick={() => onToggleVisibility?.(!isPublic)}
          className={`flex-1 py-3 rounded-xl text-sm font-medium transition-all ${
            isPublic
              ? "bg-green-600/20 text-green-400 border border-green-500/30"
              : "bg-surface-800 text-surface-200 hover:bg-surface-700"
          }`}
        >
          {isPublic ? "🌍 Public — Visible in Gallery" : "🔒 Private — Only you can see"}
        </button>

        {/* Share link */}
        <button
          onClick={() => {
            navigator.clipboard.writeText(`${window.location.origin}/song/${orderId}`);
          }}
          className="flex-1 py-3 rounded-xl bg-surface-800 text-surface-200 hover:bg-surface-700 transition-colors text-sm font-medium"
        >
          🔗 Copy Share Link
        </button>
      </div>

      {/* Regeneration option (FR-021) */}
      {onRegenerateMusic && (
        <div className="glass rounded-2xl p-6 text-center">
          <h3 className="text-white font-semibold mb-2">Not Happy?</h3>
          <p className="text-sm text-surface-200 mb-4">
            Get 2 new versions with the same lyrics. Pricing based on song length.
          </p>
          <button
            onClick={onRegenerateMusic}
            className="px-6 py-3 rounded-xl bg-accent-600/20 text-accent-400 hover:bg-accent-600/30 transition-colors text-sm font-medium"
          >
            🔄 Regenerate Music (Paid)
          </button>
        </div>
      )}
    </div>
  );
}
