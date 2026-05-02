"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { AlertCircle } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import LyricsEditor from "@/components/LyricsEditor";
import ProgressTracker from "@/components/ProgressTracker";
import SongDelivery from "@/components/SongDelivery";
import { getToken } from "@/services/auth";

interface LyricsData {
  lyrics: string;
  song_title: string;
  regeneration_count: number;
  max_free_regenerations: number;
  user_approved: boolean;
}

interface Version {
  version_label: string;
  mp3_url: string;
  generation_round: number;
}

/**
 * Song detail page — routes through stages:
 * 1. Progress tracker (while generating)
 * 2. Lyrics review (FR-013)
 * 3. Song delivery (FR-019)
 */
export default function SongPage() {
  const params = useParams();
  const orderId = params.orderId as string;
  const token = typeof window !== "undefined" ? getToken() : null;

  const [stage, setStage] = useState("loading");
  const [message, setMessage] = useState("Loading...");
  const [lyricsData, setLyricsData] = useState<LyricsData | null>(null);
  const [versions, setVersions] = useState<Version[]>([]);
  const [isPublic, setIsPublic] = useState(false);

  useEffect(() => {
    if (!token || !orderId) return;

    // Start SSE progress stream
    const eventSource = new EventSource(`/api/orders/${orderId}/progress`);
    eventSource.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setStage(data.stage);
      setMessage(data.message);

      if (data.stage === "lyrics_ready") {
        fetchLyrics();
        eventSource.close();
      } else if (data.stage === "completed") {
        fetchVersions();
        eventSource.close();
      } else if (data.stage === "refund") {
        eventSource.close();
      }
    };

    eventSource.onerror = () => {
      // Fallback: fetch current state via API
      fetchLyrics();
      fetchVersions();
      eventSource.close();
    };

    return () => eventSource.close();
  }, [token, orderId]);

  const fetchLyrics = async () => {
    if (!token) return;
    try {
      const res = await fetch(`/api/orders/${orderId}/lyrics`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setLyricsData(data);
        if (!data.user_approved) setStage("lyrics_ready");
      }
    } catch {
      /* ignore */
    }
  };

  const fetchVersions = async () => {
    if (!token) return;
    try {
      const res = await fetch(`/api/orders/${orderId}/versions`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        if (data.versions?.length > 0) {
          setVersions(data.versions);
          setStage("completed");
        }
      }
    } catch {
      /* ignore */
    }
  };

  const handleEditLyrics = async (lyrics: string, title: string) => {
    if (!token) return;
    await fetch(`/api/orders/${orderId}/lyrics`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ lyrics, song_title: title }),
    });
    fetchLyrics();
  };

  const handleRegenerateLyrics = async () => {
    if (!token) return;
    const res = await fetch(`/api/orders/${orderId}/lyrics/regenerate`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (data.payment_required) {
      alert(`Regeneration requires ₹${data.amount_inr} payment.`);
    } else {
      setStage("generating_lyrics");
      setMessage("Regenerating lyrics…");
      setTimeout(fetchLyrics, 5000);
    }
  };

  const handleApproveLyrics = async () => {
    if (!token) return;
    await fetch(`/api/orders/${orderId}/lyrics/approve`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    setStage("composing_music");
    setMessage("Composing your song…");
    // Poll for completion
    const interval = setInterval(async () => {
      await fetchVersions();
      if (versions.length > 0) clearInterval(interval);
    }, 10000);
    setTimeout(() => clearInterval(interval), 600000); // Max 10 min
  };

  const handleRegenerateMusic = async () => {
    if (!token) return;
    const res = await fetch(`/api/orders/${orderId}/regenerate-music`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    alert(
      `Music regeneration: ₹${data.amount_inr}. Razorpay checkout will open.`
    );
  };

  const handleToggleVisibility = async (pub: boolean) => {
    if (!token) return;
    await fetch(`/api/orders/${orderId}/visibility`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ is_public: pub }),
    });
    setIsPublic(pub);
  };

  return (
    <main className="bg-surface-950 text-white min-h-screen">
      <Navbar />

      <div className="pt-24 pb-16 px-4">
        {stage === "loading" && (
          <div className="text-center py-20">
            <div className="w-8 h-8 border-2 border-accent-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-surface-400">Loading your song…</p>
          </div>
        )}

        {(stage === "generating_lyrics" ||
          stage === "composing_music" ||
          stage === "retrying") && (
          <ProgressTracker stage={stage} message={message} />
        )}

        {stage === "lyrics_ready" && lyricsData && (
          <LyricsEditor
            lyrics={lyricsData.lyrics}
            songTitle={lyricsData.song_title}
            regenerationCount={lyricsData.regeneration_count}
            maxFreeRegenerations={lyricsData.max_free_regenerations}
            onEdit={handleEditLyrics}
            onRegenerate={handleRegenerateLyrics}
            onApprove={handleApproveLyrics}
          />
        )}

        {stage === "completed" && (
          <SongDelivery
            orderId={orderId}
            songTitle={lyricsData?.song_title || "Your Song"}
            versions={versions}
            onRegenerateMusic={handleRegenerateMusic}
            onToggleVisibility={handleToggleVisibility}
            isPublic={isPublic}
          />
        )}

        {stage === "refund" && (
          <div className="max-w-lg mx-auto text-center py-20">
            <div className="w-14 h-14 rounded-2xl bg-red-500/10 flex items-center justify-center mx-auto mb-4">
              <AlertCircle
                className="w-7 h-7 text-red-400"
                strokeWidth={1.5}
              />
            </div>
            <h2 className="text-2xl font-display font-bold text-white mb-4">
              Generation Issue
            </h2>
            <p className="text-surface-400 mb-6">{message}</p>
            <a
              href="/dashboard"
              className="px-6 py-3 rounded-full btn-ghost text-sm"
            >
              Go to Dashboard
            </a>
          </div>
        )}
      </div>

      <Footer />
    </main>
  );
}
