"use client";

import { useState } from "react";

interface LyricsEditorProps {
  lyrics: string;
  songTitle: string;
  regenerationCount: number;
  maxFreeRegenerations: number;
  onEdit: (lyrics: string, title: string) => void;
  onRegenerate: () => void;
  onApprove: () => void;
}

/**
 * Lyrics review & editing component (FR-013, FR-015, FR-016).
 * - Displays AI-generated lyrics
 * - Editable title (FR-016) and lyrics
 * - Regenerate button (3 free, then ₹200 each per FR-015)
 * - Approve button to trigger music generation
 */
export default function LyricsEditor({
  lyrics,
  songTitle,
  regenerationCount,
  maxFreeRegenerations,
  onEdit,
  onRegenerate,
  onApprove,
}: LyricsEditorProps) {
  const [editMode, setEditMode] = useState(false);
  const [editedLyrics, setEditedLyrics] = useState(lyrics);
  const [editedTitle, setEditedTitle] = useState(songTitle);

  const freeLeft = Math.max(0, maxFreeRegenerations - regenerationCount);

  const handleSave = () => {
    onEdit(editedLyrics, editedTitle);
    setEditMode(false);
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Song Title */}
      <div className="mb-6">
        <label className="block text-xs text-surface-200 uppercase tracking-wider mb-2">Song Title</label>
        {editMode ? (
          <input
            type="text"
            value={editedTitle}
            onChange={(e) => setEditedTitle(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-surface-800 border border-primary-500/50 text-white text-xl font-display font-bold focus:outline-none"
          />
        ) : (
          <h2 className="text-2xl font-display font-bold gradient-text">{songTitle || "Untitled Song"}</h2>
        )}
      </div>

      {/* Lyrics display/editor */}
      <div className="glass rounded-2xl p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-surface-200 uppercase tracking-wider">Lyrics</h3>
          <button
            onClick={() => {
              if (editMode) handleSave();
              else { setEditedLyrics(lyrics); setEditedTitle(songTitle); setEditMode(true); }
            }}
            className="text-xs px-3 py-1.5 rounded-full bg-surface-700 text-surface-200 hover:bg-surface-600 transition-colors"
          >
            {editMode ? "💾 Save Changes" : "✏️ Edit Lyrics"}
          </button>
        </div>

        {editMode ? (
          <textarea
            value={editedLyrics}
            onChange={(e) => setEditedLyrics(e.target.value)}
            rows={20}
            className="w-full bg-transparent text-white font-mono text-sm leading-relaxed border border-surface-700 rounded-xl p-4 focus:border-primary-500 focus:outline-none resize-none"
          />
        ) : (
          <pre className="text-white font-mono text-sm leading-relaxed whitespace-pre-wrap">{lyrics}</pre>
        )}
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-4">
        {/* Regenerate */}
        <button
          onClick={onRegenerate}
          className="flex-1 py-3 rounded-xl bg-surface-800 text-surface-200 hover:bg-surface-700 transition-colors text-sm font-medium"
        >
          🔄 Regenerate Lyrics
          <span className="block text-xs mt-1 text-surface-200">
            {freeLeft > 0 ? `${freeLeft} free left` : "₹200 per regeneration"}
          </span>
        </button>

        {/* Approve & Generate Music */}
        <button
          onClick={onApprove}
          className="flex-1 py-3 rounded-xl btn-shimmer text-white text-sm font-semibold shadow-lg shadow-primary-600/25"
        >
          ✅ Approve & Create Music
          <span className="block text-xs mt-1 opacity-80">This will start music generation</span>
        </button>
      </div>
    </div>
  );
}
