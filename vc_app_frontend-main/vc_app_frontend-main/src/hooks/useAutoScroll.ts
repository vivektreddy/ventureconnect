import { useRef, useCallback } from 'react';

export function useAutoScroll() {
  const scrollContainer = useRef<HTMLDivElement>(null);

  const autoScroll = useCallback((event: any) => {
    const container = scrollContainer.current;
    if (!container) return;

    const { clientX } = event;
    const scrollSpeed = 10;
    const scrollThreshold = 100; // pixels from the edge

    const containerRect = container.getBoundingClientRect();
    const distanceFromLeft = clientX - containerRect.left;
    const distanceFromRight = containerRect.right - clientX;

    if (distanceFromLeft < scrollThreshold) {
      container.scrollLeft -= scrollSpeed;
    } else if (distanceFromRight < scrollThreshold) {
      container.scrollLeft += scrollSpeed;
    }
  }, []);

  return { scrollContainer, autoScroll };
} 