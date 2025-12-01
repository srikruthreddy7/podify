'use client';

import { useStore } from '@/store';
import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { formatDuration } from '@/lib/utils';
import { format } from 'date-fns';

export default function LibraryPage() {
  const { shows } = useStore();
  const showsList = Object.values(shows);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: 'spring',
        stiffness: 300,
        damping: 24,
      },
    },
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
          Your Library
        </h1>
        <p className="text-text-secondary">
          {showsList.length} {showsList.length === 1 ? 'podcast' : 'podcasts'}
        </p>
      </motion.div>

      {/* Empty State */}
      {showsList.length === 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center py-20 text-center"
        >
          <div className="w-24 h-24 mb-6 rounded-full bg-gradient-primary/10 flex items-center justify-center">
            <svg className="w-12 h-12 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <h2 className="text-2xl font-display font-bold text-text-primary mb-2">
            No podcasts yet
          </h2>
          <p className="text-text-secondary mb-6 max-w-md">
            Start building your library by discovering and subscribing to podcasts
          </p>
          <Link
            href="/discover"
            className="px-6 py-3 bg-gradient-primary text-white rounded-full font-medium hover:scale-105 transition"
          >
            Discover Podcasts
          </Link>
        </motion.div>
      )}

      {/* Podcast Grid */}
      {showsList.length > 0 && (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6"
        >
          {showsList.map((show) => (
            <motion.div key={show.id} variants={itemVariants}>
              <Link
                href={`/podcast/${show.id}`}
                className="group block"
              >
                <div className="relative aspect-square rounded-lg overflow-hidden mb-3 bg-surface">
                  <Image
                    src={show.imageUrl}
                    alt={show.title}
                    fill
                    className="object-cover transition-transform group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <h3 className="font-medium text-text-primary group-hover:text-primary transition line-clamp-2 mb-1">
                  {show.title}
                </h3>
                <p className="text-sm text-text-secondary line-clamp-1">
                  {show.author}
                </p>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
