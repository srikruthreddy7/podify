// Environment configuration for Next.js
export const config = {
  livekit: {
    url: process.env.NEXT_PUBLIC_LIVEKIT_WS_URL || 'wss://your-livekit-server.com',
  },
  server: {
    url: process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000',
  },
  supabase: {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL || '',
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
  },
  audio: {
    seekInterval: 15000, // 15 seconds in milliseconds
    transcriptContextWindow: 120000, // ±120 seconds around playhead
  },
  voice: {
    commandTimeout: 500, // ms - max latency for local commands
    qaTimeout: 3000, // ms - max latency for Q&A responses
  },
};
