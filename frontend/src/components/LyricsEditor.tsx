"use client";

import { useState } from "react";
import { Save, Pencil, RefreshCw, CheckCircle2 } from "lucide-react";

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
        <label className="block text-xs text-surface-400 uppercase tracking-wider mb-2">
          Song Title
        </label>
        {editMode ? (
          <input
            type="text"
            value={editedTitle}
            onChange={(e) => setEditedTitle(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-surface-800 border border-accent-500/50 text-white text-xl font-display font-bold focus:outline-none"
          />
        ) : (
          <h2 className="text-2xl font-display font-bold gradient-text">
            {songTitle || "Untitled Song"}
          </h2>
        )}
      </div>

      {/* Lyrics display/editor */}
      <div className="glass rounded-2xl p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-surface-400 uppercase tracking-wider">
            Lyrics
          </h3>
          <button
            onClick={() => {
              if (editMode) handleSave();
              else {
                setEditedLyrics(lyrics);
                setEditedTitle(songTitle);
                setEditMode(true);
              }
            }}
            className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full bg-surface-800 text-surface-300 hover:text-white hover:bg-surface-700 transition-colors duration-200 cursor-pointer"
          >
            {editMode ? (
              <>
                <Save className="w-3 h-3" strokeWidth={2} />
                Save Changes
              </>
            ) : (
              <>
                <Pencil className="w-3 h-3" strokeWidth={2} />
                Edit Lyrics
              </>
            )}
          </button>
        </div>

        {editMode ? (
          <textarea
            value={editedLyrics}
            onChange={(e) => setEditedLyrics(e.target.value)}
            rows={20}
            className="w-full bg-transparent text-white font-mono text-sm leading-relaxed border border-surface-700 rounded-xl p-4 focus:border-accent-500 focus:outline-none resize-none"
          />
        ) : (
          <pre className="text-white font-mono text-sm leading-relaxed whitespace-pre-wrap">
            {lyrics}
          </pre>
        )}
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-4">
        {/* Regenerate */}
        <button
          onClick={onRegenerate}
          className="flex-1 flex flex-col items-center py-3 rounded-xl bg-surface-800 text-surface-300 hover:text-white hover:bg-surface-700 transition-colors duration-200 text-sm font-medium cursor-pointer"
        >
          <span className="inline-flex items-center gap-1.5">
            <RefreshCw className="w-4 h-4" strokeWidth={1.5} />
            Regenerate Lyrics
          </span>
          <span className="text-xs mt-1 text-surface-500">
            {freeLeft > 0
              ? `${freeLeft} free left`
              : "₹200 per regeneration"}
          </span>
        </button>

        {/* Approve & Generate Music */}
        <button
          onClick={onApprove}
          className="flex-1 flex flex-col items-center py-3 rounded-xl btn-accent text-sm font-semibold shadow-lg cursor-pointer"
        >
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" strokeWidth={1.5} />
            Approve & Create Music
          </span>
          <span className="text-xs mt-1 opacity-70">
            This will start music generation
          </span>
        </button>
      </div>
    </div>
  );
}
