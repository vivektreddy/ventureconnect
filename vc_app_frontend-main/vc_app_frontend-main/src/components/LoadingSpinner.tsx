import React from 'react';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'spinner' | 'pulse' | 'skeleton' | 'dots';
  isDarkMode?: boolean;
  className?: string;
  text?: string;
}

export function LoadingSpinner({ 
  size = 'md', 
  variant = 'spinner', 
  isDarkMode = false, 
  className = '',
  text 
}: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
    xl: 'w-12 h-12'
  };

  const textSizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
    xl: 'text-xl'
  };

  if (variant === 'spinner') {
    return (
      <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
        <div className={`${sizeClasses[size]} animate-spin`}>
          <svg 
            className={`w-full h-full ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`} 
            fill="none" 
            viewBox="0 0 24 24"
          >
            <circle 
              className="opacity-25" 
              cx="12" 
              cy="12" 
              r="10" 
              stroke="currentColor" 
              strokeWidth="4"
            />
            <path 
              className="opacity-75" 
              fill="currentColor" 
              d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        </div>
        {text && (
          <p className={`${textSizeClasses[size]} ${isDarkMode ? 'text-gray-300' : 'text-gray-600'} font-medium`}>
            {text}
          </p>
        )}
      </div>
    );
  }

  if (variant === 'pulse') {
    return (
      <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
        <div className={`${sizeClasses[size]} rounded-full ${isDarkMode ? 'bg-gray-600' : 'bg-gray-300'} animate-pulse`} />
        {text && (
          <p className={`${textSizeClasses[size]} ${isDarkMode ? 'text-gray-300' : 'text-gray-600'} font-medium`}>
            {text}
          </p>
        )}
      </div>
    );
  }

  if (variant === 'dots') {
    return (
      <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
        <div className="flex space-x-1">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className={`${sizeClasses[size]} rounded-full ${isDarkMode ? 'bg-gray-600' : 'bg-gray-400'} animate-bounce`}
              style={{
                animationDelay: `${i * 0.1}s`,
                animationDuration: '0.6s'
              }}
            />
          ))}
        </div>
        {text && (
          <p className={`${textSizeClasses[size]} ${isDarkMode ? 'text-gray-300' : 'text-gray-600'} font-medium`}>
            {text}
          </p>
        )}
      </div>
    );
  }

  // skeleton variant
  return (
    <div className={`space-y-4 ${className}`}>
      <div className={`h-4 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} rounded animate-pulse`} />
      <div className={`h-4 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} rounded animate-pulse w-5/6`} />
      <div className={`h-4 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} rounded animate-pulse w-4/6`} />
    </div>
  );
}

// Specialized loading component for the kanban board
export function KanbanBoardLoading({ isDarkMode }: { isDarkMode: boolean }) {
  return (
    <div className={`h-full flex flex-col ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
      {/* Header skeleton */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex justify-between items-center">
          <div className={`h-8 w-32 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} rounded animate-pulse`} />
          <div className="flex gap-3">
            <div className={`h-10 w-24 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} rounded animate-pulse`} />
            <div className={`h-10 w-24 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} rounded animate-pulse`} />
          </div>
        </div>
      </div>

      {/* Kanban columns skeleton */}
      <div className="flex-1 p-6 overflow-hidden">
        <div className="flex gap-4 h-full">
          {[1, 2, 3, 4, 5].map((col) => (
            <div key={col} className="flex-1 min-w-80">
              <div className={`p-4 rounded-lg border ${isDarkMode ? 'bg-gray-900 border-gray-700' : 'bg-gray-50 border-gray-200'} h-full`}>
                {/* Column header */}
                <div className="flex justify-between items-center mb-4">
                  <div className={`h-6 w-24 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} rounded animate-pulse`} />
                  <div className={`h-6 w-8 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} rounded animate-pulse`} />
                </div>
                
                {/* Cards skeleton */}
                <div className="space-y-3">
                  {[1, 2, 3].map((card) => (
                    <div key={card} className={`p-4 rounded-lg border ${isDarkMode ? 'bg-gray-800 border-gray-600' : 'bg-white border-gray-200'}`}>
                      <div className={`h-4 w-3/4 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} rounded animate-pulse mb-3`} />
                      <div className={`h-3 w-full ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} rounded animate-pulse mb-2`} />
                      <div className={`h-3 w-2/3 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} rounded animate-pulse mb-4`} />
                      
                      {/* Avatar and info */}
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} animate-pulse`} />
                        <div className="flex-1">
                          <div className={`h-3 w-16 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} rounded animate-pulse mb-1`} />
                          <div className={`h-2 w-12 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'} rounded animate-pulse`} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Loading overlay with spinner */}
      <div className="absolute inset-0 bg-black/10 backdrop-blur-sm flex items-center justify-center">
        <div className={`p-6 rounded-lg ${isDarkMode ? 'bg-gray-800' : 'bg-white'} shadow-lg border ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
          <LoadingSpinner 
            size="lg" 
            variant="spinner" 
            isDarkMode={isDarkMode} 
            text="Loading your deals..."
          />
        </div>
      </div>
    </div>
  );
} 