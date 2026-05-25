"use client";

import { useState, useRef, useEffect } from "react";
import { Play, Pause } from "lucide-react";

/** Module-level singleton so only one track plays at a time across all MiniPlayer instances. */
let globalAudio: HTMLAudioElement | null = null;
let globalStop: (() => void) | null = null;

interface MiniPlayerProps {
  src: string;
  label?: string;
  /** If true, renders a larger pill-shaped player card instead of just an icon */
  card?: boolean;
}

/**
 * Lightweight inline play/pause button for tile overlays.
 * Clicking stops any other currently-playing MiniPlayer first.
 */
export default function MiniPlayer({ src, label, card = false }: MiniPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  // Initialise audio element once
  useEffect(() => {
    const audio = new Audio(src);
    audio.preload = "metadata";
    audioRef.current = audio;

    audio.addEventListener("timeupdate", () => {
      setProgress(audio.duration > 0 ? (audio.currentTime / audio.duration) * 100 : 0);
    });
    audio.addEventListener("ended", () => {
      setPlaying(false);
      setProgress(0);
    });

    return () => {
      audio.pause();
      audio.src = "";
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);

  const toggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const audio = audioRef.current;
    if (!audio) return;

    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      // Stop any other playing instance
      if (globalAudio && globalAudio !== audio) {
        globalAudio.pause();
        globalStop?.();
      }
      globalAudio = audio;
      globalStop = () => setPlaying(false);
      audio.play().catch(() => {});
      setPlaying(true);
    }
  };

  if (card) {
    return (
      <div className="flex items-center gap-3 glass rounded-xl px-4 py-3 w-full">
        <button
          onClick={toggle}
          className="w-9 h-9 rounded-full bg-accent-500 hover:bg-accent-400 flex items-center justify-center text-surface-950 transition-colors duration-200 flex-shrink-0 cursor-pointer"
          aria-label={playing ? "Pause sample" : "Play sample"}
        >
          {playing ? (
            <Pause className="w-3.5 h-3.5" strokeWidth={2} fill="currentColor" />
          ) : (
            <Play className="w-3.5 h-3.5 ml-0.5" strokeWidth={2} fill="currentColor" />
          )}
        </button>
        <div className="flex-1 min-w-0">
          {label && (
            <p className="text-xs text-white/80 font-medium truncate mb-1">{label}</p>
          )}
          <div className="w-full h-1 bg-surface-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-accent-500 rounded-full transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    );
  }

  // Compact icon-only mode (for tile overlays)
  return (
    <button
      onClick={toggle}
      className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer shadow-lg ${
        playing
          ? "bg-accent-500 text-surface-950"
          : "bg-black/60 text-white hover:bg-accent-500 hover:text-surface-950"
      }`}
      aria-label={playing ? "Pause sample" : "Play sample"}
    >
      {playing ? (
        <Pause className="w-4 h-4" strokeWidth={2} fill="currentColor" />
      ) : (
        <Play className="w-4 h-4 ml-0.5" strokeWidth={2} fill="currentColor" />
      )}
    </button>
  );
}
