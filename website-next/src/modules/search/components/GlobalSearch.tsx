'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X, ArrowRight, Clock, TrendingUp, Loader2, Filter } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useLanguage } from '@/components/features/language/LanguageContext';
import { useUI } from '@/components/providers/UIContext';
import { cn } from '@/lib/utils';
import { useDebounce } from 'use-debounce';
import { SearchResult } from '../types';
import { useSession, signOut } from 'next-auth/react';
import { toast } from 'sonner';

interface GlobalSearchProps {
  isOpen: boolean;
  onClose: () => void;
  context?: 'public' | 'admin';
}

export function GlobalSearch({ isOpen, onClose, context = 'public' }: GlobalSearchProps) {
  const { data: session } = useSession();
  const [query, setQuery] = useState('');
  const [debouncedQuery] = useDebounce(query, 300);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [isMac, setIsMac] = useState(false);
  
  // Filters & Pagination
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  
  const { t } = useLanguage();
  const { toggleSearch } = useUI();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const observerTarget = useRef<HTMLDivElement>(null);

  // Detect OS
  useEffect(() => {
    setIsMac(navigator.platform.toUpperCase().indexOf('MAC') >= 0 || navigator.platform.toUpperCase().indexOf('IPHONE') >= 0);
  }, []);

  // Load recent searches
  useEffect(() => {
    const saved = localStorage.getItem(`ivy_recent_searches_${context}`);
    if (saved) {
      try {
        setRecentSearches(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse recent searches', e);
      }
    }
  }, [context]);

  const addToHistory = (term: string) => {
    const newHistory = [term, ...recentSearches.filter(s => s !== term)].slice(0, 5);
    setRecentSearches(newHistory);
    localStorage.setItem(`ivy_recent_searches_${context}`, JSON.stringify(newHistory));
  };

  const clearHistory = () => {
    setRecentSearches([]);
    localStorage.removeItem(`ivy_recent_searches_${context}`);
  };

  const handleSelect = (url: string, term?: string) => {
    if (term) addToHistory(term);
    onClose();
    router.push(url);
  };

  // Fetch Results
  const fetchResults = useCallback(async (pageNum: number, isNewQuery: boolean) => {
    if (debouncedQuery.length < 2) {
      setResults([]);
      setSelectedIndex(-1);
      return;
    }

    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        q: debouncedQuery,
        context,
        page: pageNum.toString(),
        limit: '10',
      });
      
      if (activeFilter !== 'all') {
        params.append('type', activeFilter);
      }

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };

      // @ts-ignore
      if (session?.user?.payloadToken) {
        // @ts-ignore
        headers['Authorization'] = `Bearer ${session.user.payloadToken}`;
      }

      const res = await fetch(`/api/globalsearch?${params.toString()}`, {
        credentials: 'include',
        headers,
      });
      
      if (!res.ok) {
        if (res.status === 401) {
             const errData = await res.json().catch(() => ({}));
             console.error("GlobalSearch 401 Debug:", errData);
             
             // Check if token expired
             if (errData?.debug?.methodCError?.includes('jwt expired')) {
                 toast.error("Session expired. Please login again.");
                 signOut({ callbackUrl: '/login' });
                 return;
             }
        }
        throw new Error('Search failed');
      }
      const data = await res.json();
      
      const newResults = data.results || [];
      
      if (isNewQuery) {
        setResults(newResults);
        setSelectedIndex(-1);
      } else {
        setResults(prev => [...prev, ...newResults]);
      }
      
      setHasMore(newResults.length === 10); // Assuming limit is 10
    } catch (error) {
      console.error('Search error:', error);
      if (isNewQuery) setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, [debouncedQuery, context, activeFilter]);

  // Initial Search or Filter Change
  useEffect(() => {
    setPage(1);
    fetchResults(1, true);
  }, [debouncedQuery, activeFilter, fetchResults]);

  // Infinite Scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && hasMore && !isLoading && debouncedQuery.length >= 2) {
          setPage(prev => {
            const nextPage = prev + 1;
            fetchResults(nextPage, false);
            return nextPage;
          });
        }
      },
      { threshold: 1.0 }
    );

    if (observerTarget.current) {
      observer.observe(observerTarget.current);
    }

    return () => observer.disconnect();
  }, [hasMore, isLoading, debouncedQuery, fetchResults]);

  // Focus input
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        toggleSearch();
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, toggleSearch, onClose]);

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (results.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev < results.length - 1 ? prev + 1 : prev));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev > 0 ? prev - 1 : -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && results[selectedIndex]) {
        handleSelect(results[selectedIndex].url, query);
      } else if (results.length > 0) {
        handleSelect(results[0].url, query);
      }
    }
  };

  // Scroll selected item into view
  useEffect(() => {
    if (selectedIndex >= 0 && resultsRef.current) {
      const selectedElement = resultsRef.current.children[selectedIndex] as HTMLElement;
      if (selectedElement) {
        selectedElement.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [selectedIndex]);

  const getBadgeColor = (type: string) => {
    switch (type) {
      case 'service': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'product': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'article': return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300';
      case 'customer': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
      case 'booking': return 'bg-teal-100 text-teal-800 dark:bg-teal-900 dark:text-teal-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  const filters = context === 'admin' 
    ? [
        { id: 'all', label: 'All' },
        { id: 'services', label: 'Services' },
        { id: 'customers', label: 'Customers' },
        { id: 'bookings', label: 'Bookings' },
        { id: 'blogs', label: 'Blogs' },
        { id: 'orders', label: 'Orders' },
        { id: 'products', label: 'Products' },
        { id: 'staff', label: 'Staff' },
      ]
    : [
        { id: 'all', label: 'All' },
        { id: 'services', label: 'Services' },
        { id: 'blogs', label: 'Blogs' },
      ];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl w-full h-[80vh] p-0 gap-0 overflow-hidden bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 shadow-2xl [&>button]:hidden flex flex-col">
        <DialogTitle className="sr-only">Global Search</DialogTitle>
        {/* Search Header */}
        <div className="flex flex-col border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center px-4 py-4">
            <Search className="w-5 h-5 text-zinc-400 mr-3" />
            <Input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder={t('search.placeholder', 'Search...')}
              className="border-none shadow-none focus-visible:ring-0 px-0 text-xl h-auto bg-transparent placeholder:text-zinc-400"
            />
            {query && (
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-zinc-400 hover:text-zinc-600"
                onClick={() => {
                  setQuery('');
                  setResults([]);
                  inputRef.current?.focus();
                }}
              >
                <X className="w-4 h-4" />
              </Button>
            )}
            <div className="hidden sm:flex items-center gap-1 ml-3">
              <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
                <span className="text-xs">{isMac ? '⌘' : 'Ctrl'}</span>K
              </kbd>
            </div>
          </div>
          
          {/* Filters */}
          <div className="flex items-center gap-2 px-4 pb-3 overflow-x-auto scrollbar-hide">
            <Filter className="w-4 h-4 text-zinc-400 mr-1 flex-shrink-0" />
            {filters.map(filter => (
              <button
                key={filter.id}
                onClick={() => setActiveFilter(filter.id)}
                className={cn(
                  "px-3 py-1 rounded-full text-xs font-medium transition-colors whitespace-nowrap",
                  activeFilter === filter.id 
                    ? "bg-ivy-primary text-white" 
                    : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400"
                )}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {/* Results Area */}
        <div className="flex-1 overflow-y-auto p-2" ref={resultsRef}>
          {isLoading && results.length === 0 ? (
            <div className="flex items-center justify-center py-12 text-zinc-400">
              <Loader2 className="w-6 h-6 animate-spin mr-2" />
              <span>Searching...</span>
            </div>
          ) : query.length > 0 && results.length === 0 ? (
            <div className="text-center py-12 text-zinc-500">
              <p>No results found for "{query}"</p>
            </div>
          ) : results.length > 0 ? (
            <div className="space-y-1">
              {results.map((result, index) => (
                <button
                  key={`${result.id}-${index}`}
                  onClick={() => handleSelect(result.url, query)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-colors text-left group",
                    index === selectedIndex ? "bg-zinc-100 dark:bg-zinc-900" : "hover:bg-zinc-50 dark:hover:bg-zinc-900"
                  )}
                >
                  <div className="w-10 h-10 rounded-md bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center flex-shrink-0">
                    {result.type === 'service' ? (
                      <Search className="w-5 h-5 text-ivy-primary" />
                    ) : (
                      <ArrowRight className="w-5 h-5 text-zinc-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <div className="font-medium text-zinc-900 dark:text-zinc-100 truncate group-hover:text-ivy-primary transition-colors">
                        {result.title}
                      </div>
                      <Badge variant="secondary" className={cn("text-[10px] px-1.5 py-0 h-5", getBadgeColor(result.type))}>
                        {result.type}
                      </Badge>
                    </div>
                    {result.subtitle && (
                      <div className="text-sm text-zinc-500 truncate">
                        {result.subtitle}
                      </div>
                    )}
                  </div>
                  <ArrowRight className={cn(
                    "w-4 h-4 text-zinc-300 transition-opacity",
                    index === selectedIndex ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                  )} />
                </button>
              ))}
              
              {/* Infinite Scroll Loader */}
              <div ref={observerTarget} className="h-10 flex items-center justify-center">
                {isLoading && <Loader2 className="w-4 h-4 animate-spin text-zinc-400" />}
              </div>
            </div>
          ) : (
            /* Empty State / Recent Searches */
            <div className="space-y-6 p-2">
              {recentSearches.length > 0 && (
                <div>
                  <div className="flex items-center justify-between px-3 py-2">
                    <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-2">
                      <Clock className="w-3 h-3" /> Recent
                    </span>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-auto p-0 text-xs text-zinc-400 hover:text-red-500"
                      onClick={clearHistory}
                    >
                      Clear
                    </Button>
                  </div>
                  <div className="space-y-1">
                    {recentSearches.map((term) => (
                      <button
                        key={term}
                        onClick={() => handleSearch(term)}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-md hover:bg-zinc-50 dark:hover:bg-zinc-900 text-left group"
                      >
                        <span className="text-zinc-600 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-200">
                          {term}
                        </span>
                        <ArrowRight className="w-3 h-3 text-zinc-300 opacity-0 group-hover:opacity-100" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Popular Suggestions */}
              <div>
                <div className="px-3 py-2 text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-2">
                  <TrendingUp className="w-3 h-3" /> Popular
                </div>
                <div className="grid grid-cols-2 gap-2 px-2">
                  {['Facial Treatment', 'Massage', 'Skin Care', 'Booking'].map((term) => (
                    <button
                      key={term}
                      onClick={() => handleSearch(term)}
                      className="px-3 py-2 text-sm text-zinc-600 bg-zinc-50 rounded-md hover:bg-ivy-primary/10 hover:text-ivy-primary transition-colors text-left"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
        
        {/* Footer */}
        <div className="border-t border-zinc-100 dark:border-zinc-800 px-4 py-2 bg-zinc-50/50 dark:bg-zinc-900/50 flex items-center justify-between text-xs text-zinc-400 flex-shrink-0">
          <div className="flex gap-4">
            <span><kbd className="font-sans border rounded px-1 bg-white">↵</kbd> to select</span>
            <span><kbd className="font-sans border rounded px-1 bg-white">↑↓</kbd> to navigate</span>
          </div>
          <span>IVY Beauty & Spa</span>
        </div>
      </DialogContent>
    </Dialog>
  );

  function handleSearch(term: string) {
    setQuery(term);
    inputRef.current?.focus();
  }
}
