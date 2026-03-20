"use client";

import { useEffect, useState } from "react";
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
  created_at: string;
  versions: { version_label: string; mp3_url: string }[];
}

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending_payment: { label: "Pending Payment", color: "text-yellow-400" },
  payment_received: { label: "Generating Lyrics…", color: "text-blue-400" },
  lyrics_generated: { label: "Lyrics Ready", color: "text-cyan-400" },
  music_generating: { label: "Composing Music…", color: "text-purple-400" },
  completed: { label: "Completed", color: "text-green-400" },
  music_generation_failed: { label: "Retrying…", color: "text-orange-400" },
  refund_eligible: { label: "Refund Eligible", color: "text-red-400" },
};

/**
 * User dashboard — "My Songs" (FR-022, FR-023).
 * Shows all user orders with status and versions.
 */
export default function DashboardPage() {
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [loading, setLoading] = useState(true);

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

  return (
    <main className="bg-surface-950 text-white min-h-screen">
      <Navbar />

      <div className="pt-24 pb-16 px-4 max-w-5xl mx-auto">
        <h1 className="text-3xl font-display font-bold text-white mb-8">
          My <span className="gradient-text">Songs</span>
        </h1>

        {loading ? (
          <div className="text-center py-20">
            <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-surface-200">Loading your songs…</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-20 glass rounded-2xl">
            <div className="text-5xl mb-4">🎵</div>
            <h2 className="text-xl font-display font-semibold text-white mb-2">No songs yet</h2>
            <p className="text-surface-200 mb-6">Create your first custom AI-generated song!</p>
            <a href="/create" className="px-6 py-3 rounded-full btn-shimmer text-white text-sm font-semibold">
              Create Your Song →
            </a>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => {
              const statusInfo = STATUS_LABELS[order.status] || { label: order.status, color: "text-surface-200" };
              return (
                <div key={order.order_id} className="glass rounded-2xl p-6 card-hover">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-display font-semibold text-white">
                        {order.song_title || "Untitled Song"}
                      </h3>
                      <p className="text-xs text-surface-200 mt-1">
                        {order.order_id} • {order.song_length} • ₹{order.amount_inr.toLocaleString("en-IN")}
                      </p>
                    </div>
                    <span className={`text-sm font-medium ${statusInfo.color} mt-2 sm:mt-0`}>
                      {statusInfo.label}
                    </span>
                  </div>

                  {/* Actions based on status */}
                  {order.status === "lyrics_generated" && (
                    <a href={`/song/${order.order_id}/lyrics`} className="text-sm text-primary-400 hover:text-primary-300">
                      Review Lyrics →
                    </a>
                  )}

                  {order.status === "completed" && order.versions.length > 0 && (
                    <div className="space-y-3 mt-4">
                      {order.versions.map((v) => (
                        <div key={v.version_label} className="flex items-center gap-4">
                          <span className="text-xs px-2 py-1 rounded-full bg-primary-600/20 text-primary-400 font-semibold">
                            {v.version_label}
                          </span>
                          <div className="flex-1">
                            <AudioPlayer src={v.mp3_url} compact />
                          </div>
                          <a
                            href={`/api/orders/${order.order_id}/versions/${v.version_label}/download`}
                            className="text-xs px-3 py-1.5 rounded-full bg-surface-700 text-surface-200 hover:bg-surface-600 transition-colors"
                          >
                            ⬇️ Download
                          </a>
                        </div>
                      ))}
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
