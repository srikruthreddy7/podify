import { Transcript, TranscriptSegment } from '../types';
import { config } from '../lib/config';

export class TranscriptService {
  /**
   * Fetch and parse transcript from URL
   */
  static async fetchTranscript(
    episodeId: string,
    transcriptUrl: string,
    type: 'application/srt' | 'application/json' | 'text/vtt' = 'application/srt'
  ): Promise<Transcript> {
    try {
      // Use proxy to avoid CORS issues
      const proxyUrl = new URL('/api/proxy', window.location.origin);
      proxyUrl.searchParams.set('url', transcriptUrl);

      const response = await fetch(proxyUrl.toString());

      if (!response.ok) {
        throw new Error(`Failed to fetch transcript: ${response.statusText}`);
      }

      const text = await response.text();

      let segments: TranscriptSegment[];

      if (type === 'application/srt' || type === 'text/vtt') {
        segments = this.parseSRT(text);
      } else if (type === 'application/json') {
        segments = this.parseJSON(text);
      } else {
        throw new Error(`Unsupported transcript type: ${type}`);
      }

      return {
        episodeId,
        segments,
        type: type === 'application/srt' ? 'srt' : type === 'text/vtt' ? 'vtt' : 'json',
        lastUpdated: Date.now(),
      };
    } catch (error) {
      console.error('Failed to fetch transcript:', error);
      throw error;
    }
  }

  /**
   * Parse SRT format transcript
   */
  private static parseSRT(srtText: string): TranscriptSegment[] {
    const segments: TranscriptSegment[] = [];
    const blocks = srtText.trim().split(/\n\n+/);

    for (const block of blocks) {
      const lines = block.split('\n');
      if (lines.length < 3) continue;

      const timeLine = lines[1];
      const timeMatch = timeLine.match(/(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2})[,.](\d{3})/);

      if (!timeMatch) continue;

      const startTime =
        parseInt(timeMatch[1]) * 3600000 +
        parseInt(timeMatch[2]) * 60000 +
        parseInt(timeMatch[3]) * 1000 +
        parseInt(timeMatch[4]);

      const endTime =
        parseInt(timeMatch[5]) * 3600000 +
        parseInt(timeMatch[6]) * 60000 +
        parseInt(timeMatch[7]) * 1000 +
        parseInt(timeMatch[8]);

      const text = lines.slice(2).join(' ');

      segments.push({ startTime, endTime, text });
    }

    return segments;
  }

  /**
   * Parse JSON format transcript
   */
  private static parseJSON(jsonText: string): TranscriptSegment[] {
    const data = JSON.parse(jsonText);

    if (Array.isArray(data.segments)) {
      return data.segments.map((seg: any) => ({
        startTime: seg.start * 1000,
        endTime: seg.end * 1000,
        text: seg.text,
        speaker: seg.speaker,
      }));
    }

    if (Array.isArray(data)) {
      return data.map((seg: any) => ({
        startTime: seg.start * 1000,
        endTime: seg.end * 1000,
        text: seg.text,
        speaker: seg.speaker,
      }));
    }

    throw new Error('Unrecognized JSON transcript format');
  }

  /**
   * Get segment at specific timestamp
   */
  static getSegmentAtTimestamp(transcript: Transcript, timestampMs: number): TranscriptSegment | null {
    return transcript.segments.find(
      (seg) => seg.startTime <= timestampMs && seg.endTime >= timestampMs
    ) || null;
  }
}
