import { ITunesSearchResponse, ITunesSearchResult, PodcastSearchResult } from '../types';

/**
 * Service for searching podcasts using Apple's iTunes Search API
 */
export class ITunesSearchService {
  private static readonly BASE_URL = 'https://itunes.apple.com/search';
  private static readonly DEFAULT_LIMIT = 20;
  private static readonly REQUEST_TIMEOUT = 10000; // 10 seconds

  /**
   * Search for podcasts by term
   */
  async searchPodcasts(
    term: string,
    limit: number = ITunesSearchService.DEFAULT_LIMIT,
    country: string = 'US'
  ): Promise<PodcastSearchResult[]> {
    if (!term || term.trim().length === 0) {
      throw new Error('Search term cannot be empty');
    }

    try {
      const url = this.buildSearchUrl(term, limit, country);
      console.log(`Searching iTunes API: ${url}`);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), ITunesSearchService.REQUEST_TIMEOUT);

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`iTunes API request failed: ${response.status} ${response.statusText}`);
      }

      const data: ITunesSearchResponse = await response.json();
      console.log(`iTunes API returned ${data.resultCount} results`);

      return this.mapITunesResultsToPodcastSearchResults(data.results);
    } catch (error) {
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          throw new Error('Search request timed out');
        }
        throw new Error(`Failed to search podcasts: ${error.message}`);
      }
      throw new Error('Failed to search podcasts: Unknown error');
    }
  }

  private buildSearchUrl(term: string, limit: number, country: string): string {
    const params = new URLSearchParams({
      term: term.trim(),
      media: 'podcast',
      entity: 'podcast',
      limit: limit.toString(),
      country: country,
    });

    return `${ITunesSearchService.BASE_URL}?${params.toString()}`;
  }

  private mapITunesResultsToPodcastSearchResults(
    results: ITunesSearchResult[]
  ): PodcastSearchResult[] {
    return results
      .filter(result => result.feedUrl)
      .map(result => this.mapSingleResult(result));
  }

  private mapSingleResult(result: ITunesSearchResult): PodcastSearchResult {
    const imageUrl = this.getHighestQualityArtwork(result);

    return {
      id: result.collectionId.toString(),
      title: result.collectionName || result.trackName,
      author: result.artistName,
      description: '',
      imageUrl,
      feedUrl: result.feedUrl,
      websiteUrl: result.collectionViewUrl || result.trackViewUrl,
      genre: result.primaryGenreName,
      trackCount: result.trackCount,
    };
  }

  private getHighestQualityArtwork(result: ITunesSearchResult): string {
    return (
      result.artworkUrl600 ||
      result.artworkUrl100 ||
      result.artworkUrl60 ||
      result.artworkUrl30 ||
      ''
    );
  }
}

// Export a singleton instance
export const itunesSearchService = new ITunesSearchService();
