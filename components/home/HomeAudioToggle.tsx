"use client";

import { useEffect, useRef, useState } from "react";
import { TopViewLotusIcon } from "./HomeIcons";

const AUDIO_SRC = "/audio/wowenfo.mp3";

type HomeAudioToggleProps = {
  size?: "default" | "lg";
};

export default function HomeAudioToggle({ size = "default" }: HomeAudioToggleProps) {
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

  const buttonSizeClass =
    size === "lg" ? "h-12 w-12" : "h-11 w-11 sm:h-12 sm:w-12";
  const iconSizeClass =
    size === "lg" ? "h-7 w-7 sm:h-8 sm:w-8" : "h-6 w-6 sm:h-[26px] sm:w-[26px]";

  return (
    <button
      type="button"
      onClick={() => void toggleAudio()}
      aria-label={isPlaying ? "暂停背景音乐" : "播放背景音乐"}
      aria-pressed={isPlaying}
      disabled={!isReady}
      className={`inline-flex items-center justify-center rounded-full transition-all ${buttonSizeClass} ${
        isPlaying
          ? "animate-spin-slow text-[#C8A96B] opacity-100"
          : "text-[#C8A96B] opacity-45 hover:opacity-80"
      } disabled:cursor-not-allowed disabled:opacity-30`}
    >
      <TopViewLotusIcon className={iconSizeClass} />
    </button>
  );
}
