import axios from 'axios';
import { ENV } from '../../config/env';

export interface SearchResult {
  title: string;
  url: string;
  content: string;
}

export class SearchService {
  async search(query: string, maxResults: number = 3): Promise<SearchResult[]> {
    if (ENV.TAVILY_API_KEY) {
      try {
        const response = await axios.post(
          'https://api.tavily.com/search',
          {
            api_key: ENV.TAVILY_API_KEY,
            query,
            search_depth: 'basic',
            include_answer: false,
            max_results: maxResults
          },
          { timeout: 8000 }
        );

        if (response.data && response.data.results) {
          return response.data.results.map((r: any) => ({
            title: r.title || 'Source',
            url: r.url,
            content: r.content || ''
          }));
        }
      } catch (error: any) {
        console.warn('[SearchService] Tavily search error, falling back to public feed search:', error.message);
      }
    }

    // Fallback: search Hacker News Algolia public API for current tech context
    try {
      const hnRes = await axios.get(
        `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query)}&tags=story&hitsPerPage=${maxResults}`,
        { timeout: 6000 }
      );
      if (hnRes.data && hnRes.data.hits) {
        return hnRes.data.hits.map((hit: any) => ({
          title: hit.title || 'HackerNews Discussion',
          url: hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
          content: hit.story_text || hit._highlightResult?.title?.value || ''
        }));
      }
    } catch (fallbackErr: any) {
      console.warn('[SearchService] Fallback search error:', fallbackErr.message);
    }

    return [];
  }
}

export const searchService = new SearchService();
