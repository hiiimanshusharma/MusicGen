"use client";

import { User, BookOpen, Music2 } from "lucide-react";

export default function Design2Split() {
  return (
    <div className="flex flex-col lg:flex-row w-full min-h-screen bg-[#09090b]">
      {/* LEFT: Fixed Visual Side */}
      <div className="lg:w-[45%] lg:fixed lg:top-0 lg:left-0 lg:h-screen relative flex flex-col justify-between p-12 overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=1000')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-purple-900/80 to-[#09090b]/90 mix-blend-multiply" />
        <div className="absolute inset-0 bg-black/30" />

        <div className="relative z-10">
          <h2 className="text-5xl font-bold text-white mb-4">Option 2:<br/>Split Screen Layout</h2>
          <p className="text-purple-200/80 text-lg">Clean, modern e-commerce feel. Perfect for focused input while keeping the inspiration visible.</p>
        </div>

        <div className="relative z-10 mt-12 space-y-4">
          <div className="text-sm font-semibold text-white/50 uppercase tracking-widest mb-2">Sample Songs</div>
          
          {/* Audio Player 1 */}
          <div className="flex items-center gap-4 bg-white/5 border border-white/10 p-4 rounded-xl backdrop-blur-md">
            <button className="w-10 h-10 rounded-full bg-purple-500 flex items-center justify-center text-white">
              <svg className="w-4 h-4 ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
            </button>
            <div className="flex-1">
              <h4 className="text-white font-bold text-sm">Beast Mode Activated</h4>
              <p className="text-white/60 text-xs">EDM / Bass</p>
            </div>
            <div className="w-24 h-1 bg-white/10 rounded-full"><div className="w-1/3 h-full bg-purple-500 rounded-full"/></div>
          </div>

          {/* Audio Player 2 */}
          <div className="flex items-center gap-4 bg-white/5 border border-white/10 p-4 rounded-xl backdrop-blur-md">
            <button className="w-10 h-10 rounded-full bg-purple-500 flex items-center justify-center text-white">
              <svg className="w-4 h-4 ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
            </button>
            <div className="flex-1">
              <h4 className="text-white font-bold text-sm">Morning Run Vibes</h4>
              <p className="text-white/60 text-xs">High-Tempo Pop</p>
            </div>
            <div className="w-24 h-1 bg-white/10 rounded-full"><div className="w-0 h-full bg-purple-500 rounded-full"/></div>
          </div>
        </div>
      </div>

      {/* RIGHT: Scrollable Form Side */}
      <div className="lg:w-[55%] lg:ml-[45%] p-8 lg:p-16 xl:p-24 bg-[#09090b]">
        
        <div className="max-w-2xl mx-auto space-y-16">
          
          <div className="space-y-4">
            <label className="text-sm font-semibold text-white/50 uppercase tracking-widest">Occasion</label>
            <select className="w-full bg-white/5 border border-white/10 text-white px-6 py-4 rounded-xl focus:border-purple-500 outline-none text-lg">
              <option>Daily Workout/Gym</option>
              <option>Marathon Training</option>
            </select>
          </div>

          <div className="space-y-8">
            <div className="flex items-center gap-4 border-b border-white/10 pb-4">
              <User className="text-purple-500 w-6 h-6" />
              <h3 className="text-2xl font-semibold text-white">About the Person</h3>
            </div>
            
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold text-white/50 mb-2">YOUR NAME</label>
                <input type="text" className="w-full bg-white/5 border border-white/10 px-4 py-3 rounded-lg text-white" placeholder="Name" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/50 mb-2">RECIPIENT'S NAME</label>
                <input type="text" className="w-full bg-white/5 border border-white/10 px-4 py-3 rounded-lg text-white" placeholder="Name" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/50 mb-2">GENDER</label>
              <div className="flex gap-2">
                {["Male", "Female", "Other"].map(g => (
                  <button key={g} className="flex-1 py-3 rounded-lg bg-white/5 border border-white/10 text-white/70 hover:border-purple-500 hover:text-white transition-colors">{g}</button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-8">
            <div className="flex items-center gap-4 border-b border-white/10 pb-4">
              <BookOpen className="text-purple-500 w-6 h-6" />
              <h3 className="text-2xl font-semibold text-white">Your Story</h3>
            </div>
            
            <div>
              <textarea rows={5} className="w-full bg-white/5 border border-white/10 px-4 py-4 rounded-lg text-white resize-none" placeholder="Tell us about the workout goals..." />
              <div className="flex gap-2 mt-3 flex-wrap">
                {["Current PRs", "Favorite Exercises", "Gym fails"].map(p => (
                  <span key={p} className="text-xs px-3 py-1 bg-white/5 rounded-full text-white/60">+ {p}</span>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-8">
            <div className="flex items-center gap-4 border-b border-white/10 pb-4">
              <Music2 className="text-purple-500 w-6 h-6" />
              <h3 className="text-2xl font-semibold text-white">Song Style</h3>
            </div>
            
            <div>
              <label className="block text-xs font-semibold text-white/50 mb-2">SONG LENGTH</label>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { len: "1 min", price: "₹999" },
                  { len: "2 min", price: "₹1,499" },
                  { len: "3 min", price: "₹1,999" },
                ].map(opt => (
                  <button key={opt.len} className="py-4 rounded-lg bg-white/5 border border-white/10 text-center hover:border-purple-500">
                    <div className="text-white text-sm">{opt.len}</div>
                    <div className="text-purple-400 font-bold mt-1">{opt.price}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button className="w-full py-4 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl text-lg transition-colors shadow-[0_0_30px_rgba(168,85,247,0.3)]">
            Pay ₹1,499 & Create My Song →
          </button>

        </div>
      </div>
    </div>
  );
}
