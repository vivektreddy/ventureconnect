import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { Column, Deal } from '../types';
import { useAuth } from './AuthContext';

const API_URL = import.meta.env.VITE_API_URL;

interface KanbanDataContextType {
  columns: Column[];
  loading: boolean;
  error: string | null;
  refreshData: () => Promise<void>;
  preloadData: () => Promise<void>;
  isPreloaded: boolean;
  lastUpdated: Date | null;
}

const KanbanDataContext = createContext<KanbanDataContextType | undefined>(undefined);

export function KanbanDataProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [columns, setColumns] = useState<Column[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPreloaded, setIsPreloaded] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  
  // Use ref to track if we're currently fetching to prevent duplicate requests
  const fetchingRef = useRef(false);
  const preloadTimeoutRef = useRef<NodeJS.Timeout>();

  const fetchKanbanData = useCallback(async (silent = false): Promise<Column[]> => {
    if (!user?.user_metadata.userId || !user?.user_metadata.organizationId) {
      throw new Error('User not authenticated');
    }

    if (fetchingRef.current) {
      // If already fetching, wait for it to complete
      return new Promise((resolve) => {
        const checkInterval = setInterval(() => {
          if (!fetchingRef.current) {
            clearInterval(checkInterval);
            resolve(columns);
          }
        }, 100);
      });
    }

    fetchingRef.current = true;
    
    if (!silent) {
      setLoading(true);
      setError(null);
    }

    try {
      console.log({
        method: 'POST',
        url: API_URL + '/api/v1/deals/pipeline/populate',
        headers: {
          'x-user-id': user.user_metadata.userId,
          'x-organization-id': user.user_metadata.organizationId,
        }
      });

      const response = await fetch(API_URL + '/api/v1/deals/pipeline/populate', {
        method: 'POST',
        headers: {
          'x-user-id': user.user_metadata.userId,
          'x-organization-id': user.user_metadata.organizationId,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch board data');
      }

      const apiData = await response.json();
      
      // Map API data to Column[]
      const columnsFromApi: Column[] = (apiData.data.results || []).map((col: any) => ({
        id: col.id,
        title: col.name,
        totalAmount: 0, // Calculate if needed
        deals: (col.deal_cards || []).map((deal: any) => ({
          id: deal.id,
          title: deal.title,
          description: deal.description,
          industry: 'Technology', // Default industry
          location: 'Unknown',
          contact: {
            name: deal.title || 'Unknown Contact',
            initials: (deal.title || 'UC').substring(0, 2).toUpperCase(),
            avatarColor: 'bg-blue-500' // Default avatar color
          },
          metrics: [],
          stage: col.name,
          diligenceStage: col.name, // Set diligence stage to match the column stage
          lastUpdated: new Date(),
          amount: 0
        })),
      }));

      setColumns(columnsFromApi);
      setLastUpdated(new Date());
      setIsPreloaded(true);
      
      if (!silent) {
        setLoading(false);
      }
      
      return columnsFromApi;
    } catch (err) {
      const errorMessage = 'Failed to load kanban data';
      setError(errorMessage);
      
      if (!silent) {
        setLoading(false);
      }
      
      throw new Error(errorMessage);
    } finally {
      fetchingRef.current = false;
    }
  }, [user?.user_metadata.userId, user?.user_metadata.organizationId, columns]);

  const refreshData = useCallback(async () => {
    try {
      await fetchKanbanData(false);
    } catch (error) {
      console.error('Error refreshing kanban data:', error);
    }
  }, [fetchKanbanData]);

  const preloadData = useCallback(async () => {
    if (isPreloaded && lastUpdated && Date.now() - lastUpdated.getTime() < 5 * 60 * 1000) {
      // Data is fresh (less than 5 minutes old), no need to preload
      return;
    }

    try {
      await fetchKanbanData(true); // Silent fetch
    } catch (error) {
      console.error('Error preloading kanban data:', error);
    }
  }, [fetchKanbanData, isPreloaded, lastUpdated]);

  // Auto-preload when user changes or becomes available
  useEffect(() => {
    if (user?.user_metadata.userId && user?.user_metadata.organizationId && !isPreloaded) {
      // Delay preload slightly to allow other critical auth flows to complete first
      preloadTimeoutRef.current = setTimeout(() => {
        preloadData();
      }, 500); // Reduced delay for faster preloading
    }

    return () => {
      if (preloadTimeoutRef.current) {
        clearTimeout(preloadTimeoutRef.current);
      }
    };
  }, [user?.user_metadata.userId, user?.user_metadata.organizationId, preloadData, isPreloaded]);

  // Background refresh every 10 minutes if data is stale
  useEffect(() => {
    if (!isPreloaded || !lastUpdated) return;

    const refreshInterval = setInterval(() => {
      const now = new Date();
      const timeSinceLastUpdate = now.getTime() - lastUpdated.getTime();
      
      // Refresh if data is older than 10 minutes
      if (timeSinceLastUpdate > 10 * 60 * 1000) {
        preloadData();
      }
    }, 5 * 60 * 1000); // Check every 5 minutes

    return () => clearInterval(refreshInterval);
  }, [isPreloaded, lastUpdated, preloadData]);

  const value: KanbanDataContextType = {
    columns,
    loading,
    error,
    refreshData,
    preloadData,
    isPreloaded,
    lastUpdated,
  };

  return (
    <KanbanDataContext.Provider value={value}>
      {children}
    </KanbanDataContext.Provider>
  );
}

export function useKanbanData() {
  const context = useContext(KanbanDataContext);
  if (!context) {
    throw new Error('useKanbanData must be used within KanbanDataProvider');
  }
  return context;
} 