import { StateCreator } from 'zustand';
import { VoiceSessionState, LiveKitToken } from '../types';

export interface VoiceSlice {
  voiceSession: VoiceSessionState;
  startVoiceSession: (token: LiveKitToken) => void;
  endVoiceSession: () => void;
  setVoiceError: (error: string | null) => void;
  setVoiceConnecting: (connecting: boolean) => void;
}

const initialState: VoiceSessionState = {
  isActive: false,
  isConnecting: false,
  sessionId: null,
  roomName: null,
  error: null,
  token: null,
};

export const createVoiceSlice: StateCreator<VoiceSlice> = (set) => ({
  voiceSession: initialState,

  startVoiceSession: (token) =>
    set({
      voiceSession: {
        isActive: true,
        isConnecting: false,
        sessionId: token.sessionId || null,
        roomName: token.roomName,
        error: null,
        token,
      },
    }),

  endVoiceSession: () =>
    set({
      voiceSession: initialState,
    }),

  setVoiceError: (error) =>
    set((state) => ({
      voiceSession: {
        ...state.voiceSession,
        error,
        isConnecting: false,
      },
    })),

  setVoiceConnecting: (connecting) =>
    set((state) => ({
      voiceSession: {
        ...state.voiceSession,
        isConnecting: connecting,
      },
    })),
});
