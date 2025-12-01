'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '@/store';
import { formatTime } from '@/lib/utils';
import { PlayIcon, PauseIcon, ChevronDownIcon } from './icons';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { MdReplay, MdForward30 } from 'react-icons/md';

export function AudioPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isMinimized, setIsMinimized] = useState(true);
  const pathname = usePathname();

  const { playback, setPlayback, setPosition, setPlaying, seekBy } = useStore();
  const { getEpisode, getShow } = useStore();

  const episode = playback.episodeId ? getEpisode(playback.episodeId) : null;
  const show = episode ? getShow(episode.showId) : null;

  // Handle audio source changes
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !episode) return;

    // Only load if source is different
    if (audio.src !== episode.audioUrl) {
      audio.src = episode.audioUrl;
      audio.load();
    }
  }, [episode]);

  // Handle play/pause
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !episode) return;

    if (playback.isPlaying && audio.paused) {
      audio.play().catch(console.error);
    } else if (!playback.isPlaying && !audio.paused) {
      audio.pause();
    }
  }, [episode, playback.isPlaying]);

  // Handle seeking
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !episode) return;

    // Only seek if there's a significant difference (> 1 second)
    if (Math.abs(audio.currentTime * 1000 - playback.position) > 1000) {
      audio.currentTime = playback.position / 1000;
    }
  }, [episode, playback.position]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      setPosition(audio.currentTime * 1000);
    };

    const handleDurationChange = () => {
      setPlayback({ duration: audio.duration * 1000 });
    };

    const handleEnded = () => {
      setPlaying(false);
    };

    const handleLoadStart = () => {
      setPlayback({ buffering: true });
    };

    const handleCanPlay = () => {
      setPlayback({ buffering: false });
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('durationchange', handleDurationChange);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('loadstart', handleLoadStart);
    audio.addEventListener('canplay', handleCanPlay);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('durationchange', handleDurationChange);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('loadstart', handleLoadStart);
      audio.removeEventListener('canplay', handleCanPlay);
    };
  }, [setPosition, setPlayback, setPlaying, episode?.id]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.playbackRate = playback.playbackRate;
  }, [playback.playbackRate]);

  if (!episode || !show) return null;

  const isEpisodePage = pathname?.startsWith('/episode/');
  const progress = playback.duration > 0 ? (playback.position / playback.duration) * 100 : 0;

  return (
    <>
      <audio ref={audioRef} preload="metadata" />

      {/* Mini Player - Hidden on episode pages */}
      <AnimatePresence>
        {isMinimized && !isEpisodePage && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="fixed bottom-16 md:bottom-0 left-0 right-0 md:left-64 bg-surface glass border-t border-surface-hover z-40"
            style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
          >
            <div className="relative">
              {/* Progress bar */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-surface-active">
                <motion.div
                  className="h-full bg-gradient-primary"
                  style={{ width: `${progress}%` }}
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.1 }}
                />
              </div>

              <div className="flex items-center gap-4 p-4">
                {/* Artwork */}
                <Link
                  href={`/episode/${episode.id}`}
                  className="relative w-14 h-14 rounded-lg overflow-hidden flex-shrink-0"
                >
                  <Image
                    src={episode.imageUrl || show.imageUrl}
                    alt={episode.title}
                    fill
                    className="object-cover"
                  />
                </Link>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/episode/${episode.id}`}
                    className="block font-medium text-text-primary truncate hover:underline"
                  >
                    {episode.title}
                  </Link>
                  <p className="text-sm text-text-secondary truncate">{show.title}</p>
                </div>

                {/* Controls */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => seekBy(-15000)}
                    className="w-12 h-12 flex flex-col items-center justify-center gap-0.5 rounded-full bg-surface/70 text-text-secondary hover:text-text-primary hover:border hover:border-primary transition shadow-sm backdrop-blur"
                  >
                    <MdReplay className="w-6 h-6" aria-hidden="true" />
                    <span className="text-[10px] leading-none font-semibold">15</span>
                  </button>

                  <button
                    onClick={() => setPlaying(!playback.isPlaying)}
                    className="p-3 bg-gradient-primary rounded-full text-white hover:scale-105 transition"
                  >
                    {playback.isPlaying ? (
                      <PauseIcon className="w-6 h-6" />
                    ) : (
                      <PlayIcon className="w-6 h-6" />
                    )}
                  </button>

                  <button
                    onClick={() => seekBy(30000)}
                    className="w-12 h-12 flex items-center justify-center rounded-full bg-surface/70 text-text-secondary hover:text-text-primary hover:border hover:border-primary transition shadow-sm backdrop-blur"
                  >
                    <MdForward30 className="w-6 h-6" aria-hidden="true" />
                  </button>
                </div>

                {/* Expand button */}
                <button
                  onClick={() => setIsMinimized(false)}
                  className="hidden md:block p-2 text-text-secondary hover:text-text-primary transition rotate-180"
                >
                  <ChevronDownIcon className="w-6 h-6" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
