"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Music,
  Download,
  Share2,
  Eye,
  EyeOff,
  ExternalLink,
  RefreshCw,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AudioPlayer from "@/components/AudioPlayer";
import { getToken } from "@/services/auth";

interface OrderSummary {
  order_id: string;
  status: string;
  song_title: string;
  song_length: string;
  amount_inr: number;
  language?: string;
  created_at: string;
  is_public?: boolean;
  versions: { version_label: string; mp3_url: string }[];
}

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending_payment: { label: "Pending Payment", color: "text-yellow-400" },
  payment_received: { label: "Generating Lyrics…", color: "text-blue-400" },
  lyrics_generated: { label: "Lyrics Ready", color: "text-cyan-400" },
  music_generating: { label: "Composing Music…", color: "text-amber-400" },
  completed: { label: "Completed", color: "text-emerald-400" },
  music_generation_failed: { label: "Retrying…", color: "text-orange-400" },
  refund_eligible: { label: "Refund Eligible", color: "text-red-400" },
};

/**
 * User dashboard — "My Songs" (FR-025).
 * Shows all user orders with status, playback, download, share, and visibility toggle.
 */
export default function DashboardPage() {
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      window.location.href = "/";
      return;
    }

    fetch("/api/dashboard", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setOrders(data.orders || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleShareLink = (orderId: string) => {
    const url = `${window.location.origin}/s/${orderId}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopiedId(orderId);
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  const handleToggleVisibility = async (
    orderId: string,
    currentPublic: boolean
  ) => {
    const token = getToken();
    if (!token) return;

    await fetch(`/api/orders/${orderId}/visibility`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ is_public: !currentPublic }),
    });

    setOrders((prev) =>
      prev.map((o) =>
        o.order_id === orderId ? { ...o, is_public: !currentPublic } : o
      )
    );
  };

  return (
    <main className="bg-surface-950 text-white min-h-screen">
      <Navbar />

      <div className="pt-24 pb-16 px-4 max-w-5xl mx-auto">
        <h1 className="text-3xl font-display font-bold text-white mb-8 tracking-tight">
          My <span className="gradient-text">Songs</span>
        </h1>

        {loading ? (
          <div className="text-center py-20">
            <div className="w-8 h-8 border-2 border-accent-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-surface-400">Loading your songs…</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-20 glass rounded-2xl">
            <div className="w-14 h-14 rounded-2xl bg-accent-500/10 flex items-center justify-center mx-auto mb-4">
              <Music
                className="w-7 h-7 text-accent-500"
                strokeWidth={1.5}
              />
            </div>
            <h2 className="text-xl font-display font-semibold text-white mb-2">
              No songs yet
            </h2>
            <p className="text-surface-400 mb-6">
              Create your first custom personalized song!
            </p>
            <Link
              href="/create"
              className="px-6 py-3 rounded-full btn-accent text-sm"
            >
              Create Your Song →
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const statusInfo = STATUS_LABELS[order.status] || {
                label: order.status,
                color: "text-surface-400",
              };
              return (
                <div
                  key={order.order_id}
                  className="glass rounded-2xl p-6 card-hover"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-white">
                        {order.song_title || "Untitled Song"}
                      </h3>
                      <p className="text-xs text-surface-400 mt-1">
                        {order.order_id} • {order.song_length}
                        {order.language ? ` • ${order.language}` : ""} • ₹
                        {order.amount_inr.toLocaleString("en-IN")}
                      </p>
                    </div>
                    <span
                      className={`text-sm font-medium ${statusInfo.color} mt-2 sm:mt-0`}
                    >
                      {statusInfo.label}
                    </span>
                  </div>

                  {/* Actions for lyrics review */}
                  {order.status === "lyrics_generated" && (
                    <Link
                      href={`/song/${order.order_id}`}
                      className="inline-flex items-center gap-1.5 text-sm text-accent-500 hover:text-accent-400 transition-colors duration-200"
                    >
                      Review Lyrics
                      <ExternalLink className="w-3.5 h-3.5" strokeWidth={2} />
                    </Link>
                  )}

                  {/* Completed song — playback, download, share, visibility */}
                  {order.status === "completed" &&
                    order.versions.length > 0 && (
                      <div className="space-y-3 mt-4">
                        {/* Audio versions */}
                        {order.versions.map((v) => (
                          <div
                            key={v.version_label}
                            className="flex items-center gap-4"
                          >
                            <span className="text-xs px-2.5 py-1 rounded-full bg-accent-500/10 text-accent-500 font-semibold">
                              {v.version_label}
                            </span>
                            <div className="flex-1">
                              <AudioPlayer src={v.mp3_url} compact />
                            </div>
                            <a
                              href={`/api/orders/${order.order_id}/versions/${v.version_label}/download`}
                              className="p-2 rounded-lg bg-surface-800 text-surface-300 hover:text-white hover:bg-surface-700 transition-colors duration-200 cursor-pointer"
                              title="Download MP3"
                            >
                              <Download className="w-4 h-4" strokeWidth={1.5} />
                            </a>
                          </div>
                        ))}

                        {/* Action bar: Share, Visibility, Regenerate, View */}
                        <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-surface-800/50">
                          {/* Share link (FR-027) */}
                          <button
                            onClick={() => handleShareLink(order.order_id)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-800 text-surface-300 hover:text-white hover:bg-surface-700 text-xs transition-colors duration-200 cursor-pointer"
                          >
                            <Share2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                            {copiedId === order.order_id
                              ? "Copied!"
                              : "Share Link"}
                          </button>

                          {/* Public/Private toggle (FR-027) */}
                          <button
                            onClick={() =>
                              handleToggleVisibility(
                                order.order_id,
                                !!order.is_public
                              )
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-800 text-surface-300 hover:text-white hover:bg-surface-700 text-xs transition-colors duration-200 cursor-pointer"
                          >
                            {order.is_public ? (
                              <>
                                <Eye
                                  className="w-3.5 h-3.5"
                                  strokeWidth={1.5}
                                />
                                Public
                              </>
                            ) : (
                              <>
                                <EyeOff
                                  className="w-3.5 h-3.5"
                                  strokeWidth={1.5}
                                />
                                Private
                              </>
                            )}
                          </button>

                          {/* Regenerate music (FR-021) */}
                          <Link
                            href={`/song/${order.order_id}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-800 text-surface-300 hover:text-white hover:bg-surface-700 text-xs transition-colors duration-200"
                          >
                            <RefreshCw
                              className="w-3.5 h-3.5"
                              strokeWidth={1.5}
                            />
                            Regenerate
                          </Link>

                          {/* View full song page */}
                          <Link
                            href={`/song/${order.order_id}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-800 text-surface-300 hover:text-white hover:bg-surface-700 text-xs transition-colors duration-200"
                          >
                            <ExternalLink
                              className="w-3.5 h-3.5"
                              strokeWidth={1.5}
                            />
                            View
                          </Link>
                        </div>
                      </div>
                    )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Footer />
    </main>
  );
}
