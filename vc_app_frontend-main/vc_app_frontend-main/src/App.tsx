import React, { useState } from 'react';
import { TagProvider } from './contexts/TagContext';
import { KanbanDataProvider } from './contexts/KanbanDataContext';
import { useAuth } from './contexts/AuthContext';
import { AppContent } from './components/AppContent';
import { LoadingSpinner } from './components/LoadingSpinner';

// Error Boundary Component for debugging
class ErrorBoundary extends React.Component<{children: React.ReactNode}, {hasError: boolean, error?: Error}> {
  constructor(props: {children: React.ReactNode}) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('React Error Boundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '20px', backgroundColor: '#fee', minHeight: '100vh' }}>
          <h1>Something went wrong!</h1>
          <p>Error: {this.state.error?.message}</p>
          <details>
            <summary>Error Stack (click to expand)</summary>
            <pre style={{ whiteSpace: 'pre-wrap' }}>{this.state.error?.stack}</pre>
          </details>
          <button onClick={() => this.setState({ hasError: false })}>Try again</button>
        </div>
      );
    }

    return this.props.children;
  }
}

function App() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const { loading } = useAuth();

  // Show loading state
  if (loading) {
    return (
      <div className={`h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-100'} flex items-center justify-center`}>
        <LoadingSpinner 
          size="lg" 
          variant="spinner" 
          isDarkMode={isDarkMode} 
          text="Loading..." 
        />
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <TagProvider>
        <KanbanDataProvider>
          <AppContent isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} />
        </KanbanDataProvider>
      </TagProvider>
    </ErrorBoundary>
  );
}

export default App;