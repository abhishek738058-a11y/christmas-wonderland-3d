"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

const CHIME_NOTES: Array<[number, number]> = [
  [392.0, 0.5], [440.0, 0.25], [392.0, 0.35], [329.63, 0.85],
  [392.0, 0.5], [440.0, 0.25], [392.0, 0.35], [329.63, 0.85],
  [587.33, 0.55], [587.33, 0.35], [493.88, 0.85],
  [523.25, 0.55], [523.25, 0.35], [392.0, 0.85]
];

export default function AmbientAudioToggle() {
  const [playing, setPlaying] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeRef = useRef(false);
  const idxRef = useRef(0);

  const playNote = (freq: number, dur: number) => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    const g2 = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.065, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.5);
    g2.gain.value = 0.16;

    osc.connect(gain);
    osc2.connect(g2);
    g2.connect(gain);
    gain.connect(ctx.destination);

    osc.onended = () => {
      osc.disconnect();
      osc2.disconnect();
      g2.disconnect();
      gain.disconnect();
    };

    osc.start(now);
    osc2.start(now);
    osc.stop(now + dur + 0.55);
    osc2.stop(now + dur + 0.55);
  };

  const scheduleNext = () => {
    if (!activeRef.current) return;
    const [f, d] = CHIME_NOTES[idxRef.current % CHIME_NOTES.length];
    playNote(f, d);
    idxRef.current++;
    timerRef.current = setTimeout(scheduleNext, d * 1000);
  };

  const toggle = () => {
    if (activeRef.current) {
      activeRef.current = false;
      setPlaying(false);
      if (timerRef.current) clearTimeout(timerRef.current);
      return;
    }
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    if (!ctxRef.current) ctxRef.current = new Ctx();
    if (ctxRef.current.state === "suspended") ctxRef.current.resume();
    activeRef.current = true;
    setPlaying(true);
    idxRef.current = 0;
    scheduleNext();
  };

  useEffect(() => {
    return () => {
      activeRef.current = false;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={playing ? "Mute Christmas chimes" : "Play Christmas chimes"}
      className="fixed bottom-5 right-5 z-40 glass-panel px-4 py-2.5 rounded-full flex items-center gap-2 text-xs font-semibold text-[#fff1c2] hover:border-[#e8c468] transition cursor-pointer"
    >
      {playing ? <Volume2 className="w-4 h-4 text-[#e8c468]" /> : <VolumeX className="w-4 h-4 opacity-75" />}
      <span className="hidden sm:inline">{playing ? "Chimes On" : "Ambient Chimes"}</span>
    </button>
  );
}
