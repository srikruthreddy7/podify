'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '@/store';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import {
  LiveKitRoom,
  useVoiceAssistant,
  BarVisualizer,
  RoomAudioRenderer,
  VoiceAssistantControlBar,
} from '@livekit/components-react';
import '@livekit/components-styles';

interface VoiceAssistantProps {
  episodeId: string;
  showId: string;
  isOpen: boolean;
  onClose: () => void;
}

export function VoiceAssistant({ episodeId, showId, isOpen, onClose }: VoiceAssistantProps) {
  const router = useRouter();
  const supabase = createClient();
  const {
    voiceSession,
    startVoiceSession,
    endVoiceSession,
    setVoiceError,
    setVoiceConnecting,
    playback,
    setPlaying,
  } = useStore();

  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };
    getUser();
  }, [supabase.auth]);

  const handleConnect = useCallback(async () => {
    if (!user) {
      // Redirect to login
      router.push('/auth/login');
      return;
    }

    try {
      setVoiceConnecting(true);

      // Pause the podcast
      setPlaying(false);

      // Get LiveKit token
      const { data: sessionData } = await supabase.auth.getSession();
      const response = await fetch('/api/voice/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionData.session?.access_token}`,
        },
        body: JSON.stringify({
          episodeId,
          showId,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get LiveKit token');
      }

      const tokenData = await response.json();
      startVoiceSession(tokenData);
    } catch (error: any) {
      console.error('Error connecting to voice assistant:', error);
      setVoiceError(error.message || 'Failed to connect to voice assistant');
    } finally {
      setVoiceConnecting(false);
    }
  }, [user, episodeId, showId, setVoiceConnecting, startVoiceSession, setVoiceError, setPlaying, supabase.auth, router]);

  const handleDisconnect = useCallback(() => {
    endVoiceSession();
    onClose();
  }, [endVoiceSession, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={handleDisconnect}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            className="bg-surface glass rounded-2xl p-8 max-w-lg w-full border border-surface-hover"
            onClick={(e) => e.stopPropagation()}
          >
            {!voiceSession.isActive && !voiceSession.isConnecting ? (
              <div className="text-center">
                {/* Microphone Icon */}
                <div className="w-24 h-24 mx-auto mb-6 bg-gradient-primary rounded-full flex items-center justify-center">
                  <svg
                    className="w-12 h-12 text-white"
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
                </div>

                <h2 className="text-2xl font-bold text-text-primary mb-3">
                  Voice Assistant
                </h2>
                <p className="text-text-secondary mb-8">
                  Ask me anything about this episode, create bookmarks, or control playback with your voice
                </p>

                {voiceSession.error && (
                  <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
                    <p className="text-red-400 text-sm">{voiceSession.error}</p>
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    onClick={handleConnect}
                    className="flex-1 py-3 px-6 bg-gradient-primary text-white rounded-lg font-medium hover:scale-105 transition"
                  >
                    {user ? 'Start Voice Session' : 'Sign in to Continue'}
                  </button>
                  <button
                    onClick={handleDisconnect}
                    className="py-3 px-6 bg-surface-hover text-text-secondary rounded-lg font-medium hover:text-text-primary transition"
                  >
                    Cancel
                  </button>
                </div>

                {/* Features List */}
                <div className="mt-8 text-left space-y-3">
                  <p className="text-xs text-text-tertiary uppercase tracking-wide mb-3">
                    Try saying:
                  </p>
                  {[
                    '"Pause"',
                    '"Go back 30 seconds"',
                    '"What are they talking about?"',
                    '"Create a bookmark here"',
                    '"Skip to the next chapter"',
                  ].map((example, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-text-secondary">
                      <span className="text-primary">•</span>
                      {example}
                    </div>
                  ))}
                </div>
              </div>
            ) : voiceSession.isConnecting ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 mx-auto mb-4 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                <p className="text-text-primary font-medium">Connecting...</p>
              </div>
            ) : (
              voiceSession.token && (
                <LiveKitRoom
                  token={voiceSession.token.token}
                  serverUrl={voiceSession.token.wsUrl}
                  connect={true}
                  audio={true}
                  video={false}
                  onDisconnected={handleDisconnect}
                >
                  <VoiceAssistantUI onClose={handleDisconnect} />
                  <RoomAudioRenderer />
                </LiveKitRoom>
              )
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function VoiceAssistantUI({ onClose }: { onClose: () => void }) {
  const { state, audioTrack } = useVoiceAssistant();

  return (
    <div className="text-center">
      {/* Voice Visualizer */}
      <div className="mb-6 h-32 flex items-center justify-center">
        {audioTrack && state === 'speaking' ? (
          <BarVisualizer
            state={state}
            barCount={5}
            trackRef={audioTrack}
            className="voice-visualizer"
            options={{ minHeight: 20 }}
          />
        ) : (
          <div className="flex gap-2 items-end h-20">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="w-2 bg-primary/30 rounded-full"
                style={{
                  height: state === 'listening' ? '60%' : '20%',
                  animation: state === 'listening' ? `pulse ${0.8 + i * 0.1}s infinite` : 'none',
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Status */}
      <div className="mb-6">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 border border-primary/20 rounded-full">
          <div className={`w-2 h-2 rounded-full ${state === 'listening' ? 'bg-green-500 animate-pulse' : state === 'speaking' ? 'bg-blue-500' : 'bg-gray-500'}`} />
          <span className="text-sm font-medium text-text-primary capitalize">
            {state === 'listening' ? 'Listening...' : state === 'speaking' ? 'Speaking...' : state === 'thinking' ? 'Thinking...' : 'Ready'}
          </span>
        </div>
      </div>

      <h3 className="text-xl font-semibold text-text-primary mb-2">
        Voice Assistant Active
      </h3>
      <p className="text-text-secondary mb-8">
        I'm here to help! Ask me anything about this episode.
      </p>

      {/* Control Bar */}
      <VoiceAssistantControlBar controls={{ leave: false }} />

      <button
        onClick={onClose}
        className="mt-6 py-2 px-6 bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg font-medium hover:bg-red-500/20 transition"
      >
        End Session
      </button>

      <style jsx global>{`
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
            height: 20%;
          }
          50% {
            opacity: 0.5;
            height: 80%;
          }
        }
      `}</style>
    </div>
  );
}
