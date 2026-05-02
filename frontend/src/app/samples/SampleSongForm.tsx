"use client";

import { User, BookOpen, Music2, ChevronDown } from "lucide-react";

export default function SampleSongForm({ theme, occasionName }: { theme: "frosted" | "neon" | "elegant", occasionName: string }) {
  const containerClass = {
    frosted: "relative rounded-[2.5rem] bg-black/40 border border-white/10 backdrop-blur-[16px] shadow-[0_0_80px_rgba(0,0,0,0.5)] overflow-hidden p-8 sm:p-12",
    neon: "relative rounded-xl bg-black/70 border border-purple-500/40 backdrop-blur-md shadow-[0_0_50px_rgba(168,85,247,0.2)] overflow-hidden p-8 sm:p-12",
    elegant: "relative rounded-[2rem] bg-black/30 backdrop-blur-2xl border border-white/20 shadow-[0_30px_100px_rgba(0,0,0,0.6)] overflow-hidden p-8 sm:p-12"
  }[theme];

  const inputClass = {
    frosted: "w-full px-4 py-3.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/20 focus:bg-white/10 focus:border-white/30 focus:outline-none transition-all duration-300 backdrop-blur-md",
    neon: "w-full px-4 py-3.5 rounded-md bg-purple-900/10 border border-purple-500/30 text-white placeholder-purple-300/30 focus:bg-purple-900/30 focus:border-purple-400 focus:outline-none transition-all duration-300",
    elegant: "w-full px-4 py-3.5 bg-black/20 border border-white/10 rounded-xl text-white placeholder-white/40 focus:border-rose-400 focus:bg-black/40 focus:outline-none transition-all duration-300"
  }[theme];

  const labelClass = {
    frosted: "block text-xs font-semibold text-white/50 uppercase tracking-widest mb-3",
    neon: "block text-xs font-bold text-purple-300/70 uppercase tracking-widest mb-3",
    elegant: "block text-xs font-medium text-rose-200/50 uppercase tracking-widest mb-3"
  }[theme];

  const btnClass = {
    frosted: "flex-1 py-3 rounded-xl text-sm font-medium transition-all duration-300 border",
    neon: "flex-1 py-3 rounded-md text-sm font-bold uppercase tracking-wider transition-all duration-300 border",
    elegant: "flex-1 py-3 rounded-full text-sm font-medium transition-all duration-300 border"
  }[theme];
  
  const btnSelectedClass = {
    frosted: "bg-[#d4a574] text-[#09090b] border-[#d4a574] shadow-[0_0_20px_rgba(212,165,116,0.4)]",
    neon: "bg-purple-600 text-white border-purple-400 shadow-[0_0_20px_rgba(168,85,247,0.5)]",
    elegant: "bg-rose-900/40 text-white border-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.3)]"
  }[theme];

  const btnUnselectedClass = {
    frosted: "bg-white/5 text-white/60 border-white/10 hover:bg-white/10 hover:text-white",
    neon: "bg-purple-900/10 text-purple-300/50 border-purple-500/20 hover:bg-purple-900/30 hover:border-purple-400/50 hover:text-white",
    elegant: "bg-transparent text-white/50 border-white/10 hover:border-rose-500/50 hover:text-white"
  }[theme];

  const iconColor = {
    frosted: "text-[#d4a574]",
    neon: "text-purple-400",
    elegant: "text-rose-400"
  }[theme];

  const iconBg = {
    frosted: "bg-[#d4a574]/10",
    neon: "bg-purple-500/10",
    elegant: "bg-rose-500/10"
  }[theme];

  const ctaClass = {
    frosted: "w-full py-4.5 rounded-2xl text-base font-semibold transition-all duration-300 border bg-white border-white text-[#09090b] hover:bg-zinc-200 shadow-[0_0_40px_rgba(255,255,255,0.4)]",
    neon: "w-full py-4.5 rounded-xl text-lg font-bold uppercase tracking-wider transition-all duration-300 border bg-purple-600 border-purple-400 text-white hover:bg-purple-500 shadow-[0_0_40px_rgba(168,85,247,0.6)]",
    elegant: "w-full py-4.5 rounded-full text-base font-semibold transition-all duration-300 border bg-white border-white text-black hover:bg-zinc-200 shadow-[0_0_30px_rgba(255,255,255,0.2)]"
  }[theme];

  return (
    <div className="w-full">
      <div className="flex justify-center mb-12">
        <div className="w-full max-w-sm">
          <label className="block text-xs font-semibold text-white/60 uppercase tracking-widest mb-3 text-center">
            Occasion
          </label>
          <div className="relative">
            <select className={`w-full px-6 py-4 rounded-full border text-white font-medium text-center appearance-none focus:outline-none transition-all duration-300 backdrop-blur-xl shadow-xl cursor-pointer ${
              theme === 'frosted' ? 'bg-white/10 border-white/20 focus:border-white/40' :
              theme === 'neon' ? 'bg-purple-900/40 border-purple-500/50 focus:border-purple-400' :
              'bg-black/30 border-white/20 focus:border-rose-400'
            }`}>
              <option className="text-black">{occasionName}</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-6 flex items-center text-white/50">
              <ChevronDown className="w-5 h-5" strokeWidth={2} />
            </div>
          </div>
        </div>
      </div>

      <div className={containerClass}>
        <div className="relative z-10 w-full grid grid-cols-1 lg:grid-cols-3 gap-8 xl:gap-12">
          
          {/* Column 1 */}
          <div className="space-y-6">
            <div className="flex items-start gap-3 mb-6">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${iconBg}`}>
                <User className={`w-4.5 h-4.5 ${iconColor}`} strokeWidth={1.5} />
              </div>
              <div>
                <h3 className="text-base font-semibold text-white">About the Person</h3>
                <p className="text-xs text-white/60 mt-0.5">Tell us who this song is for</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Your Name</label>
                <input type="text" placeholder="Name" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Recipient</label>
                <input type="text" placeholder="Name" className={inputClass} />
              </div>
            </div>

            <div>
              <label className={labelClass}>Gender</label>
              <div className="flex gap-3">
                <button type="button" className={`${btnClass} ${btnSelectedClass}`}>Male</button>
                <button type="button" className={`${btnClass} ${btnUnselectedClass}`}>Female</button>
              </div>
            </div>

            <div>
              <label className={labelClass}>Relationship</label>
              <input type="text" placeholder="e.g. Partner, Best Friend" className={inputClass} />
            </div>
          </div>

          {/* Column 2 */}
          <div className="space-y-6">
            <div className="flex items-start gap-3 mb-6">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${iconBg}`}>
                <BookOpen className={`w-4.5 h-4.5 ${iconColor}`} strokeWidth={1.5} />
              </div>
              <div>
                <h3 className="text-base font-semibold text-white">Your Story</h3>
                <p className="text-xs text-white/60 mt-0.5">The more you share, the better</p>
              </div>
            </div>

            <textarea rows={8} placeholder="Tell us everything! How you met, your favorite memories..." className={`${inputClass} resize-none`} />
          </div>

          {/* Column 3 */}
          <div className="space-y-6">
            <div className="flex items-start gap-3 mb-6">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${iconBg}`}>
                <Music2 className={`w-4.5 h-4.5 ${iconColor}`} strokeWidth={1.5} />
              </div>
              <div>
                <h3 className="text-base font-semibold text-white">Song Style</h3>
                <p className="text-xs text-white/60 mt-0.5">Customise the sound</p>
              </div>
            </div>

            <div>
              <label className={labelClass}>Genre</label>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={`${btnClass} px-4 ${btnSelectedClass}`}>Pop</button>
                <button type="button" className={`${btnClass} px-4 ${btnUnselectedClass}`}>Acoustic</button>
                <button type="button" className={`${btnClass} px-4 ${btnUnselectedClass}`}>EDM</button>
              </div>
            </div>

            <div>
              <label className={labelClass}>Singer Voice</label>
              <div className="flex gap-3">
                <button type="button" className={`${btnClass} ${btnSelectedClass}`}>Male</button>
                <button type="button" className={`${btnClass} ${btnUnselectedClass}`}>Female</button>
              </div>
            </div>

            <div>
              <label className={labelClass}>Song Length</label>
              <div className="grid grid-cols-3 gap-3">
                <button type="button" className={`${btnClass} ${btnUnselectedClass}`}>1 min<br/><span className="font-bold text-xs">₹999</span></button>
                <button type="button" className={`${btnClass} ${btnSelectedClass}`}>2 min<br/><span className="font-bold text-xs">₹1,499</span></button>
                <button type="button" className={`${btnClass} ${btnUnselectedClass}`}>3 min<br/><span className="font-bold text-xs">₹1,999</span></button>
              </div>
            </div>
          </div>

          <div className="col-span-1 lg:col-span-3 mt-4">
            <button className={ctaClass}>
              Pay ₹1,499 & Create My Song →
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
