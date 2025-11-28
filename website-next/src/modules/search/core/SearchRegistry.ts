import { SearchProvider } from '../types';
import { ServiceSearchProvider } from '../providers/ServiceSearchProvider';
import { BlogSearchProvider } from '../providers/BlogSearchProvider';
import { CustomerSearchProvider } from '../providers/CustomerSearchProvider';
import { BookingSearchProvider } from '../providers/BookingSearchProvider';

export class SearchRegistry {
  private providers: SearchProvider[] = [];

  constructor() {
    // Register default providers
    this.register(new ServiceSearchProvider());
    this.register(new BlogSearchProvider());
    this.register(new CustomerSearchProvider());
    this.register(new BookingSearchProvider());
  }

  register(provider: SearchProvider) {
    this.providers.push(provider);
  }

  getProviders(): SearchProvider[] {
    return this.providers;
  }
}

export const searchRegistry = new SearchRegistry();
