'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { searchStocks, searchCryptos } from '@/lib/services/priceService'
import type { SearchResult } from '@/lib/types'

interface AssetSearchProps {
  type: 'stock' | 'crypto'
  value: string
  onSelect: (symbol: string, name: string, coinGeckoId?: string) => void
}

export function AssetSearch({ type, value, onSelect }: AssetSearchProps) {
  const [query, setQuery] = useState(value)
  const [results, setResults] = useState<SearchResult[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [selectedName, setSelectedName] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const debounceRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    setQuery(value)
  }, [value])

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Cleanup debounce on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
    }
  }, [])

  const performSearch = useCallback(async (searchQuery: string) => {
    setIsLoading(true)
    try {
      const searchResults = type === 'stock'
        ? await searchStocks(searchQuery)
        : await searchCryptos(searchQuery)
      setResults(searchResults)
    } catch (error) {
      console.error('Search error:', error)
      setResults([])
    } finally {
      setIsLoading(false)
    }
  }, [type])

  const handleSearch = (searchQuery: string) => {
    setQuery(searchQuery)

    // Debounce the search
    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }

    debounceRef.current = setTimeout(() => {
      performSearch(searchQuery)
    }, 300)
  }

  const handleSelect = (result: SearchResult) => {
    setQuery(result.symbol)
    setSelectedName(result.name)
    onSelect(result.symbol, result.name, result.coinGeckoId)
    setIsOpen(false)
  }

  const handleFocus = async () => {
    setIsOpen(true)
    if (results.length === 0) {
      await performSearch(query)
    }
  }

  return (
    <div className="relative">
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => handleSearch(e.target.value.toUpperCase())}
          onFocus={handleFocus}
          placeholder={type === 'stock' ? 'Search any stock (e.g., AAPL, TSLA)' : 'Search any crypto (e.g., BTC, ETH)'}
          className="input uppercase pr-10"
        />
        {isLoading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <svg className="animate-spin h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          </div>
        )}
      </div>

      {selectedName && query && (
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{selectedName}</p>
      )}

      {isOpen && (
        <div
          ref={dropdownRef}
          className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-h-72 overflow-auto"
        >
          {isLoading && results.length === 0 ? (
            <div className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
              <svg className="animate-spin h-6 w-6 mx-auto mb-2 text-primary-500" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Searching...
            </div>
          ) : results.length > 0 ? (
            results.map((result, index) => (
              <button
                key={`${result.symbol}-${index}`}
                type="button"
                onClick={() => handleSelect(result)}
                className="w-full px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center justify-between transition-colors border-b border-gray-100 dark:border-gray-700 last:border-b-0"
              >
                <div className="flex-1 min-w-0">
                  <span className="font-medium text-gray-900 dark:text-white">{result.symbol}</span>
                  <span className="ml-2 text-sm text-gray-500 dark:text-gray-400 truncate">{result.name}</span>
                </div>
                {result.exchange && (
                  <span className="text-xs text-gray-400 dark:text-gray-500 ml-2 flex-shrink-0">{result.exchange}</span>
                )}
              </button>
            ))
          ) : query.length > 0 ? (
            <div className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
              <p>No results found for &ldquo;{query}&rdquo;</p>
              <p className="text-sm mt-1">Try a different search term</p>
            </div>
          ) : (
            <div className="px-4 py-4 text-center text-gray-500 dark:text-gray-400">
              <p className="text-sm">Type to search {type === 'stock' ? 'stocks' : 'cryptocurrencies'}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
