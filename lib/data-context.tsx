"use client"

import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import type { AnalyticsPayload } from '@/app/api/data/route';

interface DataContextValue {
  payload: AnalyticsPayload | null;
  isLoading: boolean;
  error: string | null;
}

const DataContext = createContext<DataContextValue>({
  payload: null,
  isLoading: true,
  error: null,
});

// Global singleton — survives fast-refresh and route changes
let _globalCache: AnalyticsPayload | null = null;
let _globalPromise: Promise<AnalyticsPayload> | null = null;

function fetchData(): Promise<AnalyticsPayload> {
  if (_globalCache) return Promise.resolve(_globalCache);
  if (_globalPromise) return _globalPromise;

  _globalPromise = fetch('/api/data', { cache: 'no-store' })
    .then(r => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json() as Promise<AnalyticsPayload>;
    })
    .then(data => {
      _globalCache = data;
      return data;
    });

  return _globalPromise;
}

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [payload, setPayload] = useState<AnalyticsPayload | null>(_globalCache);
  const [isLoading, setIsLoading] = useState<boolean>(!_globalCache);
  const [error, setError] = useState<string | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    if (_globalCache) {
      setPayload(_globalCache);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    fetchData()
      .then(data => {
        if (!mounted.current) return;
        setPayload(data);
        setIsLoading(false);
      })
      .catch(err => {
        if (!mounted.current) return;
        setError(String(err));
        setIsLoading(false);
      });

    return () => { mounted.current = false; };
  }, []);

  return (
    <DataContext.Provider value={{ payload, isLoading, error }}>
      {children}
    </DataContext.Provider>
  );
}

export function useDataContext(): DataContextValue {
  return useContext(DataContext);
}
