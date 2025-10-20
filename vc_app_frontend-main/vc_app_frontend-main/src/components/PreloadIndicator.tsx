import React from 'react';
import { LoadingSpinner } from './LoadingSpinner';

interface PreloadIndicatorProps {
  isPreloading: boolean;
  isDarkMode: boolean;
  className?: string;
}

export function PreloadIndicator({ isPreloading, isDarkMode, className = '' }: PreloadIndicatorProps) {
  if (!isPreloading) return null;

  return (
    <div className={`fixed top-4 right-4 z-50 ${className}`}>
      <div className={`px-3 py-2 rounded-lg shadow-lg border backdrop-blur-sm ${
        isDarkMode 
          ? 'bg-gray-800/90 border-gray-700 text-gray-200' 
          : 'bg-white/90 border-gray-200 text-gray-700'
      }`}>
        <div className="flex items-center gap-2">
          <LoadingSpinner size="sm" variant="spinner" isDarkMode={isDarkMode} />
          <span className="text-sm font-medium">Preloading...</span>
        </div>
      </div>
    </div>
  );
} 