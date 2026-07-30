"use client";

import { useEffect, useRef, useState } from "react";
import { WoodenFishIcon } from "./HomeIcons";

const AUDIO_SRC = "/audio/wowenfo.mp3";

export default function HomeAudioToggle() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const audio = new Audio(AUDIO_SRC);
    audio.loop = true;
    audio.volume = 0.45;
    audioRef.current = audio;

    const handleCanPlay = () => setIsReady(true);
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    audio.addEventListener("canplaythrough", handleCanPlay);
    audio.addEventListener("play", handlePlay);
    audio.addEventListener("pause", handlePause);

    return () => {
      audio.pause();
      audio.removeEventListener("canplaythrough", handleCanPlay);
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("pause", handlePause);
      audioRef.current = null;
    };
  }, []);

  async function toggleAudio() {
    const audio = audioRef.current;
    if (!audio) return;

    try {
      if (isPlaying) {
        audio.pause();
      } else {
        await audio.play();
      }
    } catch {
      setIsPlaying(false);
    }
  }

  return (
    <button
      type="button"
      onClick={() => void toggleAudio()}
      aria-label={isPlaying ? "暂停背景音乐" : "播放背景音乐"}
      aria-pressed={isPlaying}
      disabled={!isReady}
      className={`inline-flex h-11 w-11 items-center justify-center rounded-full transition-all sm:h-12 sm:w-12 ${
        isPlaying
          ? "animate-spin-slow text-[#C8A96B] opacity-100"
          : "text-[#C8A96B] opacity-45 hover:opacity-80"
      } disabled:cursor-not-allowed disabled:opacity-30`}
    >
      <WoodenFishIcon className="h-6 w-6 sm:h-[26px] sm:w-[26px]" />
    </button>
  );
}
