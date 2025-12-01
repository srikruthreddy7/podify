// Core domain types for Podcast Assist Web

export interface PodcastShow {
  id: string;
  title: string;
  description: string;
  author: string;
  imageUrl: string;
  feedUrl: string;
  websiteUrl?: string;
  lastUpdated: number;
  etag?: string;
  lastModified?: string;
}

export interface Episode {
  id: string;
  showId: string;
  title: string;
  description: string;
  audioUrl: string;
  duration: number; // seconds
  publishDate: number; // timestamp
  imageUrl?: string;
  episodeNumber?: number;
  seasonNumber?: number;
  chapters?: Chapter[];
  transcriptUrl?: string;
  transcriptType?: 'application/srt' | 'application/json' | 'text/vtt';
}

export interface Chapter {
  startTime: number; // milliseconds
  endTime?: number;
  title: string;
  url?: string;
  imageUrl?: string;
}

export interface Transcript {
  episodeId: string;
  segments: TranscriptSegment[];
  type: 'srt' | 'json' | 'vtt';
  lastUpdated: number;
}

export interface TranscriptSegment {
  startTime: number; // milliseconds
  endTime: number; // milliseconds
  text: string;
  speaker?: string;
}

export interface Bookmark {
  id: string;
  episodeId: string;
  timestamp: number; // milliseconds into episode
  note?: string;
  createdAt: number;
}

export interface PlaybackState {
  episodeId: string | null;
  position: number; // milliseconds
  duration: number; // milliseconds
  isPlaying: boolean;
  buffering: boolean;
  playbackRate: number;
}

export interface VoiceIntent {
  type: IntentType;
  parameters?: Record<string, any>;
  utterance: string;
  confidence: number;
}

export type IntentType =
  | 'pause'
  | 'resume'
  | 'seek_backward'
  | 'seek_forward'
  | 'next_chapter'
  | 'previous_chapter'
  | 'bookmark'
  | 'show_bookmarks'
  | 'rewind_and_play'
  | 'summarize'
  | 'explain'
  | 'question'
  | 'jump_to'
  | 'unknown';

export interface VoiceCommand {
  intent: VoiceIntent;
  timestamp: number;
  executed: boolean;
  result?: any;
  error?: string;
}

export interface QAContext {
  episodeId: string;
  playheadMs: number;
  transcriptWindow: TranscriptSegment[];
  query: string;
}

export interface QAResponse {
  answer: string;
  confidence: number;
  sources: {
    segment: TranscriptSegment;
    relevance: number;
  }[];
  suggestedSeek?: number; // milliseconds
}

// iTunes Search API types
export interface ITunesSearchResult {
  wrapperType: string;
  kind: string;
  collectionId: number;
  trackId: number;
  artistName: string;
  collectionName: string;
  trackName: string;
  collectionCensoredName: string;
  trackCensoredName: string;
  collectionViewUrl: string;
  feedUrl: string;
  trackViewUrl: string;
  artworkUrl30?: string;
  artworkUrl60?: string;
  artworkUrl100?: string;
  artworkUrl600?: string;
  collectionPrice?: number;
  trackPrice?: number;
  releaseDate: string;
  collectionExplicitness: string;
  trackExplicitness: string;
  trackCount: number;
  country: string;
  primaryGenreName: string;
  contentAdvisoryRating?: string;
  genreIds?: string[];
  genres?: string[];
}

export interface ITunesSearchResponse {
  resultCount: number;
  results: ITunesSearchResult[];
}

export interface PodcastSearchResult {
  id: string;
  title: string;
  author: string;
  description: string;
  imageUrl: string;
  feedUrl: string;
  websiteUrl?: string;
  genre?: string;
  trackCount?: number;
}

// Database types (Supabase)
export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserSubscription {
  id: string;
  user_id: string;
  show_id: string;
  show_title: string;
  show_author: string | null;
  show_description: string | null;
  show_image_url: string | null;
  rss_feed_url: string;
  subscribed_at: string;
  last_checked_at: string;
}

export interface DatabaseBookmark {
  id: string;
  user_id: string;
  episode_id: string;
  episode_title: string;
  show_id: string;
  show_title: string;
  position_ms: number;
  note: string | null;
  transcript_snippet: string | null;
  created_at: string;
  updated_at: string;
}

export interface ListeningHistory {
  id: string;
  user_id: string;
  episode_id: string;
  show_id: string;
  position_ms: number;
  duration_ms: number;
  last_played_at: string;
  completed: boolean;
}

export interface VoiceSession {
  id: string;
  user_id: string;
  episode_id: string;
  show_id: string;
  room_name: string;
  livekit_token: string | null;
  started_at: string;
  ended_at: string | null;
  duration_seconds: number | null;
  commands_executed: number;
  questions_asked: number;
}

export interface DatabaseVoiceCommand {
  id: string;
  session_id: string;
  user_id: string;
  command_type: string;
  utterance: string | null;
  response: string | null;
  executed: boolean;
  confidence: number | null;
  parameters: Record<string, any> | null;
  created_at: string;
}

// LiveKit types
export interface LiveKitToken {
  token: string;
  wsUrl: string;
  roomName: string;
  participantIdentity: string;
  sessionId?: string;
}

export interface VoiceSessionState {
  isActive: boolean;
  isConnecting: boolean;
  sessionId: string | null;
  roomName: string | null;
  error: string | null;
  token: LiveKitToken | null;
}
