"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AudioPlayer from "@/components/AudioPlayer";

interface ShareData {
  order_id: string;
  song_title: string;
  creator_name: string;
  versions: { version_label: string; mp3_url: string }[];
}

/**
 * Public share page (T073, FR-027).
 * Accessible without login — plays the song publicly if owner toggled visibility.
 */
export default function SharePage() {
  const params = useParams();
  const orderId = params.orderId as string;

  const [song, setSong] = useState<ShareData | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    fetch(`/api/share/${orderId}`)
      .then((res) => {
        if (!res.ok) throw new Error("Not found");
        return res.json();
      })
      .then((data) => {
        setSong(data);
        setLoading(false);
      })
      .catch(() => {
        setNotFound(true);
        setLoading(false);
      });
  }, [orderId]);

  return (
    <main className="bg-surface-950 text-white min-h-screen">
      <Navbar />

      <div className="pt-24 pb-16 px-4">
        {loading ? (
          <div className="text-center py-20">
            <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-surface-200">Loading song…</p>
          </div>
        ) : notFound ? (
          <div className="text-center py-20 max-w-lg mx-auto">
            <div className="text-5xl mb-4">🔒</div>
            <h2 className="text-2xl font-display font-bold text-white mb-4">
              Song Not Available
            </h2>
            <p className="text-surface-200 mb-6">
              This song is either private or doesn&apos;t exist.
            </p>
            <a href="/" className="px-6 py-3 rounded-full btn-shimmer text-white text-sm font-semibold">
              Create Your Own Song →
            </a>
          </div>
        ) : song ? (
          <div className="max-w-2xl mx-auto animate-fade-in">
            {/* Song header */}
            <div className="text-center mb-10">
              <div className="text-4xl mb-4">🎵</div>
              <h1 className="text-3xl font-display font-bold gradient-text mb-2">
                {song.song_title}
              </h1>
              <p className="text-surface-200">
                Created by {song.creator_name} on <span className="text-primary-400">MusicGen</span>
              </p>
            </div>

            {/* Audio versions */}
            <div className="space-y-4 mb-10">
              {song.versions.map((v) => (
                <div key={v.version_label} className="glass rounded-2xl p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="px-3 py-1 rounded-full bg-primary-600/20 text-primary-400 text-sm font-semibold">
                      Version {v.version_label}
                    </span>
                  </div>
                  <AudioPlayer src={v.mp3_url} title={`${song.song_title} — Version ${v.version_label}`} />
                </div>
              ))}
            </div>

            {/* CTA */}
            <div className="glass rounded-2xl p-8 text-center">
              <h3 className="text-lg font-display font-semibold text-white mb-2">
                Love this? Create your own!
              </h3>
              <p className="text-sm text-surface-200 mb-4">
                Turn your memories into a custom personalized song in minutes.
              </p>
              <a href="/create" className="inline-block px-8 py-3 rounded-full btn-shimmer text-white text-sm font-semibold">
                Create Your Song →
              </a>
            </div>
          </div>
        ) : null}
      </div>

      <Footer />
    </main>
  );
}
