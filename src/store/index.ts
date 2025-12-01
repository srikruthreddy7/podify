import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { createPlayerSlice, PlayerSlice } from './player-slice';
import { createFeedsSlice, FeedsSlice } from './feeds-slice';
import { createTranscriptsSlice, TranscriptsSlice } from './transcripts-slice';
import { createBookmarksSlice, BookmarksSlice } from './bookmarks-slice';
import { createVoiceSlice, VoiceSlice } from './voice-slice';

// Combined store type
export type AppStore = PlayerSlice & FeedsSlice & TranscriptsSlice & BookmarksSlice & VoiceSlice;

// Create the combined store with persistence
export const useStore = create<AppStore>()(
  persist(
    (...a) => ({
      ...createPlayerSlice(...a),
      ...createFeedsSlice(...a),
      ...createTranscriptsSlice(...a),
      ...createBookmarksSlice(...a),
      ...createVoiceSlice(...a),
    }),
    {
      name: 'podcast-assist-storage',
      storage: createJSONStorage(() => localStorage),
      // Only persist these slices (don't persist playback state which is transient)
      partialize: (state) => ({
        shows: state.shows,
        episodes: state.episodes,
        bookmarks: state.bookmarks,
        transcripts: state.transcripts,
      }),
    }
  )
);
