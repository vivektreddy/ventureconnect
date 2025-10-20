import { useCallback, useRef } from 'react';
import { useKanbanData } from '../contexts/KanbanDataContext';

interface NavigationPreloaderOptions {
  hoverDelay?: number;
  enabled?: boolean;
}

export function useNavigationPreloader(options: NavigationPreloaderOptions = {}) {
  const { hoverDelay = 300, enabled = true } = options;
  const { preloadData, isPreloaded } = useKanbanData();
  const hoverTimeoutRef = useRef<NodeJS.Timeout>();

  const handleMouseEnter = useCallback((route: string) => {
    if (!enabled || isPreloaded) return;

    // Only preload for kanban route
    if (route !== '/kanban' && route !== 'dealflow') return;

    // Clear any existing timeout
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }

    // Set timeout to preload after hover delay
    hoverTimeoutRef.current = setTimeout(() => {
      preloadData().catch(error => {
        console.error('Navigation preload failed:', error);
      });
    }, hoverDelay);
  }, [enabled, isPreloaded, preloadData, hoverDelay]);

  const handleMouseLeave = useCallback(() => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
  }, []);

  const handleClick = useCallback((route: string) => {
    // Immediate preload on click if not already preloaded
    if (!enabled || isPreloaded) return;

    if (route === '/kanban' || route === 'dealflow') {
      preloadData().catch(error => {
        console.error('Navigation preload on click failed:', error);
      });
    }
  }, [enabled, isPreloaded, preloadData]);

  // Cleanup on unmount
  const cleanup = useCallback(() => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
  }, []);

  return {
    handleMouseEnter,
    handleMouseLeave,
    handleClick,
    cleanup,
    isPreloaded
  };
} 