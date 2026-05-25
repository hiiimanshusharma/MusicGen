"use client";

import { User, BookOpen, Music2, CheckCircle2 } from "lucide-react";

export default function Design3Centered() {
  return (
    <div className="relative w-full min-h-screen py-24 px-4 sm:px-8 bg-black">
      {/* Blurred Background Image */}
      <div 
        className="fixed inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1522673607200-164d1b6ce486?q=80&w=1000')" }}
      />
      <div className="fixed inset-0 bg-black/60 backdrop-blur-2xl" />
      <div className="fixed inset-0 bg-gradient-to-b from-rose-900/20 to-black/80" />

      {/* Main Content container */}
      <div className="relative z-10 max-w-3xl mx-auto space-y-12">
        
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-white tracking-tight">Option 3: Centered Cards</h2>
          <p className="text-rose-200/80 text-lg">A modular, typeform-style approach. Each section is its own elevated card floating over a deeply blurred romantic background.</p>
        </div>

        {/* Audio Players Card */}
        <div className="bg-black/40 border border-white/10 rounded-3xl p-6 backdrop-blur-md shadow-2xl">
          <h3 className="text-white/50 text-xs font-bold uppercase tracking-widest mb-4">Sample Tracks</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex items-center gap-4 bg-white/5 rounded-2xl p-3">
              <button className="w-10 h-10 rounded-full bg-rose-500 flex items-center justify-center text-white shrink-0">
                <svg className="w-4 h-4 ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
              </button>
              <div>
                <h4 className="text-white font-bold text-sm">The Day We Met</h4>
                <p className="text-white/50 text-xs">Acoustic Romance</p>
              </div>
            </div>
            <div className="flex items-center gap-4 bg-white/5 rounded-2xl p-3">
              <button className="w-10 h-10 rounded-full bg-rose-500 flex items-center justify-center text-white shrink-0">
                <svg className="w-4 h-4 ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
              </button>
              <div>
                <h4 className="text-white font-bold text-sm">Forever With You</h4>
                <p className="text-white/50 text-xs">Classical Piano</p>
              </div>
            </div>
          </div>
        </div>

        {/* Occasion Card */}
        <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-md shadow-2xl">
          <label className="block text-rose-300 text-sm font-bold uppercase tracking-widest mb-4">Occasion</label>
          <select className="w-full bg-black/40 border border-white/10 text-white px-6 py-4 rounded-xl focus:border-rose-500 outline-none text-lg">
            <option>Anniversary</option>
            <option>Wedding</option>
            <option>Valentine's Day</option>
          </select>
        </div>

        {/* About Person Card */}
        <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-md shadow-2xl">
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-rose-500/20 p-2 rounded-lg">
              <User className="text-rose-400 w-6 h-6" />
            </div>
            <h3 className="text-2xl font-bold text-white">About the Person</h3>
          </div>
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <input type="text" className="w-full bg-black/40 border border-white/10 px-5 py-4 rounded-xl text-white placeholder:text-white/30 focus:border-rose-500" placeholder="Your Name" />
              <input type="text" className="w-full bg-black/40 border border-white/10 px-5 py-4 rounded-xl text-white placeholder:text-white/30 focus:border-rose-500" placeholder="Recipient's Name" />
            </div>
            <div className="flex gap-3">
              {["Male", "Female", "Other"].map(g => (
                <button key={g} className="flex-1 py-4 rounded-xl bg-black/40 border border-white/10 text-white/70 hover:border-rose-500 hover:text-white transition-colors">{g}</button>
              ))}
            </div>
          </div>
        </div>

        {/* Your Story Card */}
        <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-md shadow-2xl">
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-rose-500/20 p-2 rounded-lg">
              <BookOpen className="text-rose-400 w-6 h-6" />
            </div>
            <h3 className="text-2xl font-bold text-white">Your Story</h3>
          </div>
          <textarea rows={6} className="w-full bg-black/40 border border-white/10 px-5 py-4 rounded-xl text-white placeholder:text-white/30 focus:border-rose-500 resize-none" placeholder="Tell us how you met, your favorite memories..." />
        </div>

        {/* Style Card */}
        <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-md shadow-2xl">
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-rose-500/20 p-2 rounded-lg">
              <Music2 className="text-rose-400 w-6 h-6" />
            </div>
            <h3 className="text-2xl font-bold text-white">Song Style</h3>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {[
              { len: "1 min", price: "₹999" },
              { len: "2 min", price: "₹1,499" },
              { len: "3 min", price: "₹1,999" },
            ].map(opt => (
              <button key={opt.len} className="py-5 rounded-xl bg-black/40 border border-white/10 text-center hover:border-rose-500 transition-colors">
                <div className="text-white font-medium mb-1">{opt.len}</div>
                <div className="text-rose-400 font-bold">{opt.price}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Checkout Button */}
        <button className="w-full py-5 bg-white text-black font-bold rounded-2xl text-xl hover:scale-[1.02] transition-transform shadow-[0_0_40px_rgba(255,255,255,0.3)]">
          Pay ₹1,499 & Create My Song →
        </button>

      </div>
    </div>
  );
}
