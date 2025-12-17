import { User } from '@/payload-types';

export interface SearchResult {
  id: string;
  title: string;
  subtitle?: string;
  image?: string;
  url: string;
  type: string;
  score: number;
  metadata?: any;
}

export interface SearchProvider {
  name: string;
  collection: string;
  /**
   * The RBAC permission required to execute this search provider.
   * The SearchEngine will check this BEFORE calling the search() method.
   * Example: 'sales:orders:read' or 'crm:customers:read'
   */
  requiredPermission?: string;
  
  /**
   * Execute the search logic.
   * MUST pass `user` to payload.find() to enforce Row-Level Security.
   */
  search(
    query: string, 
    user: User | null, 
    context: 'public' | 'admin', 
    options?: { 
      mode?: 'accuracy' | 'performance';
      limit?: number;
      page?: number;
    }
  ): Promise<SearchResult[]>;
}
