'use client';

import { useStore } from '@/store';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { formatDuration } from '@/lib/utils';
import { format } from 'date-fns';
import { PlayIcon, PauseIcon } from '@/components/icons';
import { use, useEffect } from 'react';
import { rssParserService } from '@/services/rss-parser';

export default function PodcastPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params);
  const { getShow, getEpisodesByShow, playback, setPlayback, setPlaying, updateShow, addEpisodes } = useStore();

  const show = getShow(id);
  const episodes = getEpisodesByShow(id);

  useEffect(() => {
    const refreshFeed = async () => {
      if (show?.feedUrl) {
        try {
          // Pass null for etag/lastModified to force a check, 
          // or we could store these in the show object to be more efficient
          const result = await rssParserService.fetchAndParseFeed(show.feedUrl);
          if (result) {
            updateShow(show.id, result.show);
            addEpisodes(result.episodes);
          }
        } catch (error) {
          console.error('Failed to refresh podcast feed:', error);
        }
      }
    };

    refreshFeed();
  }, [show?.feedUrl, show?.id]);

  if (!show) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-text-secondary">Podcast not found</p>
      </div>
    );
  }

  const playEpisode = (episodeId: string) => {
    const episode = episodes.find((ep) => ep.id === episodeId);
    if (!episode) return;

    // If it's the same episode, just toggle play state
    // Otherwise, start from beginning
    if (playback.episodeId === episodeId) {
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

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="relative h-80 md:h-96 bg-gradient-dark">
        <div className="absolute inset-0 bg-gradient-radial opacity-50" />
        <div className="relative h-full flex items-end p-4 md:p-8">
          <div className="flex gap-6 items-end w-full">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="relative w-48 h-48 rounded-lg overflow-hidden shadow-2xl flex-shrink-0"
            >
              <Image
                src={show.imageUrl}
                alt={show.title}
                fill
                className="object-cover"
              />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="flex-1 pb-4"
            >
              <p className="text-sm text-text-secondary mb-2">PODCAST</p>
              <h1 className="text-3xl md:text-5xl font-display font-bold text-text-primary mb-3">
                {show.title}
              </h1>
              <p className="text-text-secondary mb-2">{show.author}</p>
              <p className="text-sm text-text-tertiary">
                {episodes.length} {episodes.length === 1 ? 'episode' : 'episodes'}
              </p>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="p-4 md:p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8 max-w-3xl"
        >
          <h2 className="text-xl font-semibold text-text-primary mb-3">About</h2>
          <p className="text-text-secondary leading-relaxed">{show.description}</p>
        </motion.div>

        {/* Episodes List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h2 className="text-xl font-semibold text-text-primary mb-4">Episodes</h2>
          <div className="space-y-2">
            {episodes.map((episode, index) => {
              const isPlaying = playback.episodeId === episode.id && playback.isPlaying;
              const isCurrentEpisode = playback.episodeId === episode.id;

              return (
                <motion.div
                  key={episode.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`flex gap-4 p-4 rounded-lg transition ${
                    isCurrentEpisode
                      ? 'bg-primary/10 border border-primary/20'
                      : 'bg-surface hover:bg-surface-hover'
                  }`}
                >
                  {/* Play Button */}
                  <button
                    onClick={() => {
                      if (isCurrentEpisode) {
                        setPlaying(!playback.isPlaying);
                      } else {
                        playEpisode(episode.id);
                      }
                    }}
                    className="w-12 h-12 flex items-center justify-center bg-gradient-primary text-white rounded-full hover:scale-105 transition flex-shrink-0"
                  >
                    {isPlaying ? (
                      <PauseIcon className="w-5 h-5" />
                    ) : (
                      <PlayIcon className="w-5 h-5" />
                    )}
                  </button>

                  {/* Episode Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-text-primary mb-1 line-clamp-2">
                      {episode.title}
                    </h3>
                    <p className="text-sm text-text-secondary line-clamp-2 mb-2">
                      {episode.description.replace(/<[^>]*>/g, '')}
                    </p>
                    <div className="flex items-center gap-3 text-xs text-text-tertiary">
                      <span>{format(new Date(episode.publishDate), 'MMM d, yyyy')}</span>
                      <span>•</span>
                      <span>{formatDuration(episode.duration)}</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
