'use client';

import { useStore } from '@/store';
import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { formatTime, formatDuration } from '@/lib/utils';
import { format } from 'date-fns';
import {
  PlayIcon,
  PauseIcon,
  ChevronDownIcon
} from '@/components/icons';
import {
  MdSpeed,
  MdReplay,
  MdSkipPrevious,
  MdSkipNext,
  MdForward30
} from 'react-icons/md';
import { useRouter } from 'next/navigation';
import { use, useCallback, useEffect, useRef, useState } from 'react';
import { VoiceAssistant } from '@/components/voice-assistant';

const speedOptions = [1, 1.25, 1.5, 1.75, 2];

function formatSpeedLabel(speed: number) {
  const formatted = speed % 1 === 0 ? speed.toFixed(0) : speed.toFixed(2).replace(/\.?0+$/, '');
  return `${formatted}x`;
}

export default function EpisodePage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params);
  const router = useRouter();
  const [showVoiceAssistant, setShowVoiceAssistant] = useState(false);

  const {
    getEpisode,
    getShow,
    getEpisodesByShow,
    playback,
    setPlayback,
    setPlaying,
    seekBy,
    setPosition,
    voiceSession,
    endVoiceSession,
    setPlaybackRate,
  } = useStore();

  const episode = getEpisode(id);

  if (!episode) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-text-secondary mb-4">Episode not found</p>
          <Link
            href="/library"
            className="text-primary hover:underline"
          >
            Return to Library
          </Link>
        </div>
      </div>
    );
  }

  const show = getShow(episode.showId);
  const relatedEpisodes = getEpisodesByShow(episode.showId)
    .filter(ep => ep.id !== episode.id)
    .slice(0, 5);

  const isCurrentEpisode = playback.episodeId === episode.id;
  const isPlaying = isCurrentEpisode && playback.isPlaying;
  const progress = isCurrentEpisode && playback.duration > 0
    ? (playback.position / playback.duration) * 100
    : 0;

  const circularControlClass =
    'w-14 h-14 flex items-center justify-center rounded-full border border-transparent bg-surface/70 text-text-secondary hover:border-primary hover:text-text-primary transition shadow-sm disabled:opacity-30 disabled:cursor-not-allowed';

  const normalizedSpeed =
    speedOptions.find((rate) => Math.abs(rate - playback.playbackRate) < 0.01) ?? speedOptions[0];
  const speedLabel = formatSpeedLabel(normalizedSpeed);

  const handleSpeedToggle = () => {
    const currentIndex = speedOptions.findIndex((rate) => Math.abs(rate - normalizedSpeed) < 0.01);
    const nextRate = speedOptions[(currentIndex + 1) % speedOptions.length];
    setPlaybackRate(nextRate);
  };

  const jumpToStart = () => {
    if (!isCurrentEpisode) return;
    setPosition(0);
  };

  const jumpToEnd = () => {
    if (!isCurrentEpisode) return;
    setPosition(playback.duration);
  };

  const progressBarRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const seekCleanupRef = useRef<() => void>(() => {});

  const handlePlayPause = () => {
    // If voice assistant is active, end the session first
    if (voiceSession.isActive) {
      endVoiceSession();
      setShowVoiceAssistant(false);
    }

    if (isCurrentEpisode) {
      setPlaying(!playback.isPlaying);
    } else {
      setPlayback({
        episodeId: episode.id,
        position: 0,
        duration: episode.duration * 1000,
        isPlaying: true,
        buffering: false,
        playbackRate: playback.playbackRate,
      });
    }
  };

  const handleVoiceAssistant = () => {
    setShowVoiceAssistant(true);
  };

  const seekToPointer = useCallback(
    (clientX: number) => {
      if (!isCurrentEpisode || playback.duration <= 0 || !progressBarRef.current) return;

      const rect = progressBarRef.current.getBoundingClientRect();
      const clampedX = Math.min(Math.max(clientX - rect.left, 0), rect.width);
      const percentage = rect.width > 0 ? clampedX / rect.width : 0;
      const newPosition = percentage * playback.duration;
      setPosition(newPosition);
    },
    [isCurrentEpisode, playback.duration, setPosition]
  );

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isCurrentEpisode) return;
    seekToPointer(e.clientX);
  };

  const handleProgressPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isCurrentEpisode) return;

    e.preventDefault();
    seekCleanupRef.current();
    isDraggingRef.current = true;
    seekToPointer(e.clientX);

    const moveHandler = (event: PointerEvent) => {
      seekToPointer(event.clientX);
    };

    let upHandler: ((event: PointerEvent) => void) | null = null;

    const cleanup = () => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;
      window.removeEventListener('pointermove', moveHandler);
      if (upHandler) {
        window.removeEventListener('pointerup', upHandler);
        window.removeEventListener('pointerleave', upHandler);
      }
      seekCleanupRef.current = () => {};
    };

    upHandler = (event: PointerEvent) => {
      seekToPointer(event.clientX);
      cleanup();
    };

    seekCleanupRef.current = cleanup;

    window.addEventListener('pointermove', moveHandler);
    window.addEventListener('pointerup', upHandler);
    window.addEventListener('pointerleave', upHandler);
  };

  useEffect(() => {
    return () => {
      seekCleanupRef.current();
    };
  }, []);

  if (!show) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-text-secondary">Show not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-8">
      {/* Header with Back Button */}
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-xl border-b border-surface">
        <div className="p-4 flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-surface rounded-full transition"
          >
            <ChevronDownIcon className="w-6 h-6 rotate-90 text-text-primary" />
          </button>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-text-tertiary">Now Playing</p>
            <h2 className="font-medium text-text-primary truncate">{episode.title}</h2>
          </div>
        </div>
      </div>

      {/* Episode Artwork and Controls */}
      <div className="p-6 md:p-12 max-w-2xl mx-auto">
        {/* Artwork */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative aspect-square w-full max-w-md mx-auto rounded-2xl overflow-hidden shadow-2xl mb-8"
        >
          <Image
            src={episode.imageUrl || show.imageUrl}
            alt={episode.title}
            fill
            className="object-cover"
            priority
          />
        </motion.div>

        {/* Episode Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <h1 className="text-2xl md:text-3xl font-bold text-text-primary mb-3">
            {episode.title}
          </h1>
          <Link
            href={`/podcast/${show.id}`}
            className="text-lg text-primary hover:underline"
          >
            {show.title}
          </Link>
          <p className="text-sm text-text-tertiary mt-2">
            {format(new Date(episode.publishDate), 'MMMM d, yyyy')} • {formatDuration(episode.duration)}
          </p>
        </motion.div>

        {/* Playback Controls */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          {/* Progress Bar */}
          <div className="mb-4">
            <div
              ref={progressBarRef}
              onClick={handleProgressClick}
              onPointerDown={handleProgressPointerDown}
              className="h-2 bg-surface-active rounded-full cursor-pointer relative group"
              style={{ touchAction: 'none' }}
            >
              <motion.div
                className="h-full bg-gradient-primary rounded-full relative"
                style={{ width: `${progress}%` }}
              >
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition" />
              </motion.div>
            </div>
            <div className="flex justify-between text-xs text-text-tertiary mt-2">
              <span>{isCurrentEpisode ? formatTime(playback.position) : '0:00'}</span>
              <span>{formatDuration(episode.duration)}</span>
            </div>
          </div>

          {/* Control Buttons */}
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={handleSpeedToggle}
              className={`${circularControlClass} flex-col gap-0.5 px-3 text-sm font-semibold`}
              aria-label={`Toggle playback speed, currently ${speedLabel}`}
              type="button"
            >
              <MdSpeed className="w-5 h-5" aria-hidden="true" />
              <span className="text-[10px] leading-none">{speedLabel}</span>
            </button>

            <button
              onClick={() => seekBy(-15000)}
              disabled={!isCurrentEpisode}
              className={`${circularControlClass} flex flex-col items-center gap-0.5`}
              aria-label="Rewind 15 seconds"
              type="button"
            >
              <MdReplay className="w-6 h-6" aria-hidden="true" />
              <span className="text-[10px] leading-none font-semibold">15</span>
            </button>

            <button
              onClick={jumpToStart}
              disabled={!isCurrentEpisode}
              className={circularControlClass}
              aria-label="Jump to start of the episode"
              type="button"
            >
              <MdSkipPrevious className="w-6 h-6" aria-hidden="true" />
            </button>

            <button
              onClick={handlePlayPause}
              className="p-5 bg-gradient-primary rounded-full text-white hover:scale-105 transition shadow-lg"
              disabled={voiceSession.isActive && !isPlaying}
              type="button"
            >
              {isPlaying ? (
                <PauseIcon className="w-10 h-10" />
              ) : (
                <PlayIcon className="w-10 h-10" />
              )}
            </button>

            <button
              onClick={jumpToEnd}
              disabled={!isCurrentEpisode}
              className={circularControlClass}
              aria-label="Jump to end of the episode"
              type="button"
            >
              <MdSkipNext className="w-6 h-6" aria-hidden="true" />
            </button>

            <button
              onClick={() => seekBy(30000)}
              disabled={!isCurrentEpisode}
              className={circularControlClass}
              aria-label="Forward 30 seconds"
              type="button"
            >
              <MdForward30 className="w-6 h-6" aria-hidden="true" />
            </button>
          </div>

          {/* Voice Assistant Button */}
          <div className="mt-8 flex justify-center">
            <button
              onClick={handleVoiceAssistant}
              className={`flex items-center gap-3 px-8 py-4 rounded-full font-medium transition shadow-lg ${
                voiceSession.isActive
                  ? 'bg-green-500/10 text-green-400 border-2 border-green-500/30 animate-pulse'
                  : 'bg-gradient-primary text-white hover:scale-105'
              }`}
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                />
              </svg>
              <span>
                {voiceSession.isActive ? 'Voice Assistant Active' : 'Ask Voice Assistant'}
              </span>
            </button>
          </div>
        </motion.div>

        {/* Episode Description */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-8"
        >
          <h2 className="text-xl font-semibold text-text-primary mb-3">Episode Description</h2>
          <div
            className="text-text-secondary leading-relaxed prose prose-invert max-w-none"
            dangerouslySetInnerHTML={{ __html: episode.description }}
          />
        </motion.div>

        {/* Related Episodes */}
        {relatedEpisodes.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <h2 className="text-xl font-semibold text-text-primary mb-4">More from {show.title}</h2>
            <div className="space-y-3">
              {relatedEpisodes.map((relatedEp) => {
                const isRelatedPlaying = playback.episodeId === relatedEp.id && playback.isPlaying;
                const isRelatedCurrent = playback.episodeId === relatedEp.id;

                return (
                  <Link
                    key={relatedEp.id}
                    href={`/episode/${relatedEp.id}`}
                    className={`flex gap-4 p-4 rounded-lg transition ${
                      isRelatedCurrent
                        ? 'bg-primary/10 border border-primary/20'
                        : 'bg-surface hover:bg-surface-hover'
                    }`}
                  >
                    {/* Artwork */}
                    <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                      <Image
                        src={relatedEp.imageUrl || show.imageUrl}
                        alt={relatedEp.title}
                        fill
                        className="object-cover"
                      />
                      {isRelatedPlaying && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                          <div className="w-3 h-3 bg-primary rounded-full animate-pulse" />
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-text-primary line-clamp-2 mb-1">
                        {relatedEp.title}
                      </h3>
                      <div className="flex items-center gap-2 text-xs text-text-tertiary">
                        <span>{format(new Date(relatedEp.publishDate), 'MMM d, yyyy')}</span>
                        <span>•</span>
                        <span>{formatDuration(relatedEp.duration)}</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </div>

      {/* Voice Assistant Modal */}
      <VoiceAssistant
        episodeId={episode.id}
        showId={episode.showId}
        isOpen={showVoiceAssistant}
        onClose={() => setShowVoiceAssistant(false)}
      />
    </div>
  );
}
