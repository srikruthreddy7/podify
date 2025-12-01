'use client';

import { motion } from 'framer-motion';

export default function SettingsPage() {
  return (
    <div className="min-h-screen p-4 md:p-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-4xl md:text-5xl font-display font-bold gradient-text mb-2">
          Settings
        </h1>
        <p className="text-text-secondary">Manage your preferences</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="max-w-2xl"
      >
        <div className="bg-surface rounded-lg p-6">
          <h2 className="text-xl font-semibold text-text-primary mb-4">
            Coming Soon
          </h2>
          <p className="text-text-secondary">
            Settings and preferences will be available in a future update.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
