"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AudioPlayer from "@/components/AudioPlayer";

interface GallerySong {
  order_id: string;
  song_title: string;
  creator_name: string;
  versions: { version_label: string; mp3_url: string }[];
}

/**
 * Public gallery page (FR-025, FR-028).
 * Shows songs marked public by users — only plays, no download.
 */
export default function GalleryPage() {
  const [songs, setSongs] = useState<GallerySong[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/gallery")
      .then((res) => res.json())
      .then((data) => {
        setSongs(data.songs || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <main className="bg-surface-950 text-white min-h-screen">
      <Navbar />

      <div className="pt-24 pb-16 px-4 max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-white mb-4">
            Community <span className="gradient-text">Gallery</span>
          </h1>
          <p className="text-surface-200">Listen to songs created by our community</p>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto" />
          </div>
        ) : songs.length === 0 ? (
          <div className="text-center py-20 glass rounded-2xl">
            <div className="text-5xl mb-4">🎶</div>
            <h2 className="text-xl font-display font-semibold text-white mb-2">No public songs yet</h2>
            <p className="text-surface-200">Be the first to share your creation!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {songs.map((song) => (
              <div key={song.order_id} className="glass rounded-2xl p-6 card-hover">
                <h3 className="text-lg font-display font-semibold text-white mb-1 truncate">
                  {song.song_title}
                </h3>
                <p className="text-sm text-surface-200 mb-4">by {song.creator_name}</p>

                {song.versions[0] && (
                  <AudioPlayer src={song.versions[0].mp3_url} compact />
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </main>
  );
}
