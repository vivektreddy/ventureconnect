import React, { useState } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { KanbanBoard } from '../pages/KanbanBoard';
import { Dashboard } from '../pages/Dashboard';
import { Connector } from '../pages/Connector';
import { Account } from '../pages/Account';
import Documentation from '../pages/Documentation';
import Calendar from '../pages/Calendar';
import { Settings } from '../pages/Settings';
import { Archive } from '../pages/Archive';
import { SignUp } from '../pages/SignUp';
import Login from '../pages/Login';
import { useAuth } from '../contexts/AuthContext';
import { useKanbanData } from '../contexts/KanbanDataContext';
import { PreloadIndicator } from './PreloadIndicator';
import { supabase } from '../utils/supabaseClient';

interface AppContentProps {
  isDarkMode: boolean;
  setIsDarkMode: (darkMode: boolean) => void;
}

export function AppContent({ isDarkMode, setIsDarkMode }: AppContentProps) {
  const { user } = useAuth();
  const { loading: kanbanLoading } = useKanbanData();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const location = useLocation();

  const handleToggle = () => setIsSidebarOpen(!isSidebarOpen);
  const handlePageChange = (page: string) => setCurrentPage(page);

  const handleLogout = () => {
    supabase.auth.signOut();
  };

  // Check if current route is login
  const isLoginPage = location.pathname === '/login';

  if (!user && !isLoginPage) {
    return <Navigate to="/login" />;
  }

  return (
    <>
      {/* Preload indicator */}
      <PreloadIndicator 
        isPreloading={kanbanLoading && location.pathname !== '/kanban'} 
        isDarkMode={isDarkMode} 
      />
      
      {isLoginPage ? (
        // Full screen layout for login page
        <div className={`h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-100'}`}>
          <Routes>
            <Route path="/login" element={<Login />} />
          </Routes>
        </div>
      ) : (
        // Regular layout with sidebar for all other pages
        <div className={`h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-100'} flex flex-col`}>
          <div className="flex flex-1 overflow-hidden">
            <Sidebar 
              isOpen={isSidebarOpen} 
              onToggle={handleToggle}
              currentPage={currentPage}
              onPageChange={handlePageChange}
              isDarkMode={isDarkMode}
              logout={handleLogout}
            />
            <main className={`flex-1 h-[98%] w-[98%] m-auto overflow-auto shadow-md rounded-2xl border ${isDarkMode ? 'border-gray-800' : 'border-gray-200'}`}>
              <Routes>
                <Route path="/" element={<Dashboard isDarkMode={isDarkMode} />} />
                <Route path="/kanban" element={<KanbanBoard isDarkMode={isDarkMode} />} />
                <Route path="/connector" element={<Connector isDarkMode={isDarkMode} />} />
                <Route path="/docs" element={<Documentation isDarkMode={isDarkMode} />} />
                <Route path="/settings" element={<Settings isDarkMode={isDarkMode} setIsDarkMode={setIsDarkMode} />} />
                <Route path="/calendar" element={<Calendar isDarkMode={isDarkMode} />} />
                <Route path="/archive" element={<Archive isDarkMode={isDarkMode} />} />
                <Route path="/signup" element={<SignUp />} />
                <Route path="/account" element={<Account isDarkMode={isDarkMode} />} />
              </Routes>
            </main>
          </div>
        </div>
      )}
    </>
  );
} 