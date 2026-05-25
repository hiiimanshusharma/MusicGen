"use client";

import { useState } from "react";
import SampleSongForm from "./SampleSongForm";

const SampleAudioPlayer = ({ title, genre, colorTheme }: { title: string, genre: string, colorTheme: string }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  
  const accentClass = 
    colorTheme === "gold" ? "bg-[#d4a574] text-[#09090b]" :
    colorTheme === "neon" ? "bg-[#a855f7] text-white" :
    "bg-[#f43f5e] text-white";

  const progressClass = 
    colorTheme === "gold" ? "bg-[#d4a574]" :
    colorTheme === "neon" ? "bg-[#a855f7]" :
    "bg-[#f43f5e]";

  return (
    <div className="flex items-center gap-4 bg-black/40 border border-white/20 p-4 rounded-2xl backdrop-blur-xl shadow-xl hover:bg-black/60 transition-colors">
      <button 
        onClick={() => setIsPlaying(!isPlaying)}
        className={`w-12 h-12 rounded-full flex items-center justify-center hover:scale-105 transition-transform shadow-[0_0_15px_rgba(0,0,0,0.2)] ${accentClass}`}
      >
        {isPlaying ? (
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M6 4h4v16H6zm8 0h4v16h-4z"/></svg>
        ) : (
          <svg className="w-5 h-5 ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
        )}
      </button>
      <div className="flex-1">
        <h4 className="text-white font-bold text-sm tracking-wide">{title}</h4>
        <p className="text-white/60 text-xs font-medium uppercase tracking-wider mt-0.5">{genre}</p>
      </div>
      <div className="hidden sm:block w-24 md:w-32 h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div className={`h-full ${progressClass} ${isPlaying ? 'w-2/3' : 'w-0'} transition-all duration-1000 ease-out`} />
      </div>
      <div className="text-xs text-white/50 font-mono">
        {isPlaying ? "0:45 / 2:30" : "0:00 / 2:30"}
      </div>
    </div>
  );
};

export default function SamplesPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#09090b]">
      
      {/* ── DESIGN 1: Frosted Glass (Birthday) ── */}
      <section className="relative w-full min-h-screen py-24 px-4 sm:px-8 overflow-hidden border-b-[20px] border-black">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1530103862676-de3c9de59a9e?q=80&w=2070')", backgroundPosition: "center 30%" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-[#09090b]/80" />
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] bg-[#d4a574] rounded-full mix-blend-screen filter blur-[150px] opacity-20" />
        
        <div className="relative z-10 w-full max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row gap-8 items-end justify-between mb-12">
            <div>
              <h2 className="text-5xl font-bold text-white mb-3 drop-shadow-lg">Option 1: Frosted Glass</h2>
              <p className="text-white/80 text-lg max-w-xl font-medium drop-shadow">
                Soft curves, pill-shaped inputs, highly translucent backgrounds. Gives a warm, premium feel.
              </p>
            </div>
            <div className="w-full md:w-auto flex flex-col gap-3 min-w-[320px]">
              <SampleAudioPlayer title="Happy 30th, Sarah!" genre="Upbeat Pop" colorTheme="gold" />
              <SampleAudioPlayer title="Cheers to 50 Years" genre="Acoustic Folk" colorTheme="gold" />
            </div>
          </div>
          
          <SampleSongForm theme="frosted" occasionName="Birthday Party" />
        </div>
      </section>

      {/* ── DESIGN 2: Neon Cyber (Workout) ── */}
      <section className="relative w-full min-h-screen py-24 px-4 sm:px-8 overflow-hidden border-b-[20px] border-black">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=2070')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-purple-900/20 to-[#09090b]/80" />
        <div className="absolute top-[20%] right-[0%] w-[40%] h-[60%] bg-purple-600 rounded-full mix-blend-screen filter blur-[150px] opacity-30 animate-pulse-slow" />
        
        <div className="relative z-10 w-full max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row gap-8 items-end justify-between mb-12">
            <div>
              <h2 className="text-5xl font-bold text-white mb-3 drop-shadow-lg">Option 2: Neon Studio</h2>
              <p className="text-purple-200/80 text-lg max-w-xl font-medium drop-shadow">
                Harder edges, vibrant colored borders, high contrast. Great for energetic or edgy moments.
              </p>
            </div>
            <div className="w-full md:w-auto flex flex-col gap-3 min-w-[320px]">
              <SampleAudioPlayer title="Beast Mode Activated" genre="EDM / Bass" colorTheme="neon" />
              <SampleAudioPlayer title="Morning Run Vibes" genre="High-Tempo Pop" colorTheme="neon" />
            </div>
          </div>
          
          <SampleSongForm theme="neon" occasionName="Daily Workout" />
        </div>
      </section>

      {/* ── DESIGN 3: Elegant Minimalist (Romance) ── */}
      <section className="relative w-full min-h-screen py-24 px-4 sm:px-8 overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1522673607200-164d1b6ce486?q=80&w=2070')" }}
        />
        <div className="absolute inset-0 bg-black/50" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/40 to-black/90" />
        <div className="absolute top-[10%] left-[20%] w-[50%] h-[50%] bg-rose-600 rounded-full mix-blend-screen filter blur-[150px] opacity-15" />
        
        <div className="relative z-10 w-full max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row gap-8 items-end justify-between mb-12">
            <div>
              <h2 className="text-5xl font-bold text-white mb-3 drop-shadow-lg">Option 3: Elegant Minimalist</h2>
              <p className="text-rose-200/80 text-lg max-w-xl font-medium drop-shadow">
                Sleek underline inputs, darker opacity, delicate borders. Perfect for emotional and sophisticated stories.
              </p>
            </div>
            <div className="w-full md:w-auto flex flex-col gap-3 min-w-[320px]">
              <SampleAudioPlayer title="The Day We Met" genre="Acoustic Romance" colorTheme="rose" />
              <SampleAudioPlayer title="Forever With You" genre="Classical Piano" colorTheme="rose" />
            </div>
          </div>
          
          <SampleSongForm theme="elegant" occasionName="Romantic Date" />
        </div>
      </section>

    </div>
  );
}
