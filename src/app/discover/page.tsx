'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { useStore } from '@/store';
import { itunesSearchService } from '@/services/itunes-search';
import { rssParserService } from '@/services/rss-parser';
import { PodcastSearchResult } from '@/types';
import { SearchIcon, PlusIcon } from '@/components/icons';

export default function DiscoverPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [rssFeedUrl, setRssFeedUrl] = useState('');
  const [results, setResults] = useState<PodcastSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [subscribing, setSubscribing] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { addShow, addEpisodes, shows } = useStore();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;

    setLoading(true);
    setError(null);
    try {
      const searchResults = await itunesSearchService.searchPodcasts(searchTerm);
      setResults(searchResults);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to search podcasts');
    } finally {
      setLoading(false);
    }
  };

  const handleAddRssFeed = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rssFeedUrl.trim()) return;

    setSubscribing('rss-feed');
    setError(null);
    try {
      const result = await rssParserService.fetchAndParseFeed(rssFeedUrl);
      if (result) {
        addShow(result.show);
        addEpisodes(result.episodes);
        setRssFeedUrl('');
        alert('Successfully subscribed!');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add RSS feed');
    } finally {
      setSubscribing(null);
    }
  };

  const handleSubscribe = async (podcast: PodcastSearchResult) => {
    // Check if already subscribed
    if (shows[podcast.id]) {
      alert('Already subscribed to this podcast');
      return;
    }

    setSubscribing(podcast.id);
    setError(null);
    try {
      const result = await rssParserService.fetchAndParseFeed(podcast.feedUrl);
      if (result) {
        addShow(result.show);
        addEpisodes(result.episodes);
        alert('Successfully subscribed!');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to subscribe');
    } finally {
      setSubscribing(null);
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-4xl md:text-5xl font-display font-bold gradient-text mb-2">
          Discover
        </h1>
        <p className="text-text-secondary">Find your next favorite podcast</p>
      </motion.div>

      {/* Search Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-8"
      >
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="flex-1 relative">
            <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-secondary" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search podcasts by name or author..."
              className="w-full pl-12 pr-4 py-3 bg-surface rounded-lg text-text-primary placeholder-text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 bg-gradient-primary text-white rounded-lg font-medium hover:scale-105 transition disabled:opacity-50 disabled:hover:scale-100"
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>
      </motion.div>

      {/* RSS Feed Input */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mb-8"
      >
        <h2 className="text-lg font-semibold text-text-primary mb-3">
          Or add by RSS feed URL
        </h2>
        <form onSubmit={handleAddRssFeed} className="flex gap-2">
          <input
            type="url"
            value={rssFeedUrl}
            onChange={(e) => setRssFeedUrl(e.target.value)}
            placeholder="https://example.com/feed.xml"
            className="flex-1 px-4 py-3 bg-surface rounded-lg text-text-primary placeholder-text-tertiary focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <button
            type="submit"
            disabled={subscribing === 'rss-feed'}
            className="px-6 py-3 bg-surface-hover text-text-primary rounded-lg font-medium hover:bg-surface-active transition disabled:opacity-50"
          >
            {subscribing === 'rss-feed' ? 'Adding...' : 'Add Feed'}
          </button>
        </form>
      </motion.div>

      {/* Error Message */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400"
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search Results */}
      <AnimatePresence>
        {results.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <h2 className="text-xl font-semibold text-text-primary mb-4">
              Search Results ({results.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {results.map((podcast, index) => (
                <motion.div
                  key={podcast.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex gap-4 p-4 bg-surface rounded-lg hover:bg-surface-hover transition"
                >
                  <div className="relative w-24 h-24 rounded-lg overflow-hidden flex-shrink-0">
                    <Image
                      src={podcast.imageUrl}
                      alt={podcast.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-text-primary line-clamp-2 mb-1">
                      {podcast.title}
                    </h3>
                    <p className="text-sm text-text-secondary mb-2">
                      {podcast.author}
                    </p>
                    {podcast.genre && (
                      <span className="inline-block px-2 py-1 text-xs bg-primary/10 text-primary rounded">
                        {podcast.genre}
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => handleSubscribe(podcast)}
                    disabled={subscribing === podcast.id || !!shows[podcast.id]}
                    className="self-start p-2 bg-gradient-primary text-white rounded-lg hover:scale-105 transition disabled:opacity-50 disabled:hover:scale-100"
                  >
                    {shows[podcast.id] ? (
                      <span className="text-xs">Subscribed</span>
                    ) : subscribing === podcast.id ? (
                      <span className="text-xs">Adding...</span>
                    ) : (
                      <PlusIcon className="w-5 h-5" />
                    )}
                  </button>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
