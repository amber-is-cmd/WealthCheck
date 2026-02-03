'use client'

import { useState, useEffect, useRef } from 'react'
import { searchStocks, searchCryptos } from '@/lib/services/priceService'
import type { SearchResult } from '@/lib/types'

interface AssetSearchProps {
  type: 'stock' | 'crypto'
  value: string
  onSelect: (symbol: string, name: string) => void
}

export function AssetSearch({ type, value, onSelect }: AssetSearchProps) {
  const [query, setQuery] = useState(value)
  const [results, setResults] = useState<SearchResult[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [selectedName, setSelectedName] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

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

  const handleSearch = (searchQuery: string) => {
    setQuery(searchQuery)

    if (searchQuery.length === 0) {
      const popular = type === 'stock' ? searchStocks('') : searchCryptos('')
      setResults(popular)
      return
    }

    const searchResults = type === 'stock'
      ? searchStocks(searchQuery)
      : searchCryptos(searchQuery)
    setResults(searchResults)
  }

  const handleSelect = (result: SearchResult) => {
    setQuery(result.symbol)
    setSelectedName(result.name)
    onSelect(result.symbol, result.name)
    setIsOpen(false)
  }

  const handleFocus = () => {
    setIsOpen(true)
    if (query.length === 0) {
      const popular = type === 'stock' ? searchStocks('') : searchCryptos('')
      setResults(popular)
    }
  }

  return (
    <div className="relative">
      <input
        ref={inputRef}
        type="text"
        value={query}
        onChange={(e) => handleSearch(e.target.value.toUpperCase())}
        onFocus={handleFocus}
        placeholder={type === 'stock' ? 'Search stocks (e.g., AAPL)' : 'Search crypto (e.g., BTC)'}
        className="input uppercase"
      />

      {selectedName && query && (
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{selectedName}</p>
      )}

      {isOpen && results.length > 0 && (
        <div
          ref={dropdownRef}
          className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-h-60 overflow-auto"
        >
          {results.map((result) => (
            <button
              key={result.symbol}
              type="button"
              onClick={() => handleSelect(result)}
              className="w-full px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center justify-between transition-colors"
            >
              <div>
                <span className="font-medium text-gray-900 dark:text-white">{result.symbol}</span>
                <span className="ml-2 text-sm text-gray-500 dark:text-gray-400">{result.name}</span>
              </div>
              {result.exchange && (
                <span className="text-xs text-gray-400 dark:text-gray-500">{result.exchange}</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
