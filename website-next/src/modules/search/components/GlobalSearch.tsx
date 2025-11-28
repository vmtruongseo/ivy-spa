'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X, ArrowRight, Clock, TrendingUp, Trash2, Loader2, Command } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useLanguage } from '@/components/features/language/LanguageContext';
import { useUI } from '@/components/providers/UIContext';
import { cn } from '@/lib/utils';
import { useDebounce } from 'use-debounce';
import { SearchResult } from '../types';

interface GlobalSearchProps {
  isOpen: boolean;
  onClose: () => void;
}

export function GlobalSearch({ isOpen, onClose }: GlobalSearchProps) {
  const [query, setQuery] = useState('');
  const [debouncedQuery] = useDebounce(query, 300);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [isMac, setIsMac] = useState(false);
  
  const { t, language } = useLanguage();
  const { toggleSearch } = useUI();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Detect OS
  useEffect(() => {
    setIsMac(navigator.platform.toUpperCase().indexOf('MAC') >= 0 || navigator.platform.toUpperCase().indexOf('IPHONE') >= 0);
  }, []);

  // Load recent searches
  useEffect(() => {
    const saved = localStorage.getItem('ivy_recent_searches');
    if (saved) {
      try {
        setRecentSearches(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse recent searches', e);
      }
    }
  }, []);

  const addToHistory = (term: string) => {
    const newHistory = [term, ...recentSearches.filter(s => s !== term)].slice(0, 5);
    setRecentSearches(newHistory);
    localStorage.setItem('ivy_recent_searches', JSON.stringify(newHistory));
  };

  const clearHistory = () => {
    setRecentSearches([]);
    localStorage.removeItem('ivy_recent_searches');
  };

  const handleSelect = (url: string, term?: string) => {
    if (term) addToHistory(term);
    onClose();
    router.push(url);
  };

  // Fetch Results
  useEffect(() => {
    if (debouncedQuery.length < 2) {
      setResults([]);
      setSelectedIndex(-1);
      return;
    }

    const fetchResults = async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/globalsearch?q=${encodeURIComponent(debouncedQuery)}&context=public`);
        if (!res.ok) throw new Error('Search failed');
        const data = await res.json();
        setResults(data.results || []);
        setSelectedIndex(-1);
      } catch (error) {
        console.error('Search error:', error);
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchResults();
  }, [debouncedQuery]);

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
      case 'post': return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300';
      case 'staff': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[600px] p-0 gap-0 overflow-hidden bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 shadow-2xl [&>button]:hidden">
        {/* Search Header */}
        <div className="flex items-center border-b border-zinc-100 dark:border-zinc-800 px-4 py-3">
          <Search className="w-5 h-5 text-zinc-400 mr-3" />
          <Input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleInputKeyDown}
            placeholder={t('search.placeholder', 'Search services, treatments, products...')}
            className="border-none shadow-none focus-visible:ring-0 px-0 text-lg h-auto bg-transparent placeholder:text-zinc-400"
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

        {/* Results Area */}
        <div className="max-h-[60vh] overflow-y-auto p-2" ref={resultsRef}>
          {isLoading ? (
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
              <div className="px-3 py-2 text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                Results
              </div>
              {results.map((result, index) => (
                <button
                  key={result.id}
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

              {/* Popular Suggestions (Static for now, could be dynamic) */}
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
        <div className="border-t border-zinc-100 dark:border-zinc-800 px-4 py-2 bg-zinc-50/50 dark:bg-zinc-900/50 flex items-center justify-between text-xs text-zinc-400">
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
