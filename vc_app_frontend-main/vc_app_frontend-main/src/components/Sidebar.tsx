import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Home, Book, LayoutGrid, Info, FileText, Settings, Clock, Mail, Phone, Globe, MoreVertical, MoreHorizontal, Calendar, User, ToyBrick, Plug, Archive } from 'lucide-react';
import { useNavigate, useLocation, Navigate } from 'react-router-dom';
import PromoCard from './cards/PromoCard';
import { ProfileCard } from './cards/ProfileCard';
import { useAuth } from '../contexts/AuthContext';
import { useNavigationPreloader } from '../hooks/useNavigationPreloader';

interface SidebarProps {
    isOpen: boolean;
    onToggle: () => void;
    currentPage: string;
    onPageChange: (page: string) => void;
    isDarkMode: boolean;
    logout: () => void;
}

export function Sidebar({ isOpen, onToggle, currentPage, onPageChange, isDarkMode, logout }: SidebarProps) {
    const { user, loading } = useAuth();
    if (loading) return <div>Loading...</div>
    if (!user) return <Navigate to="/login" />

    const [showPromoCard, setShowPromoCard] = useState(true);
    const [showProfileCard, setShowProfileCard] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const [isNavigating, setIsNavigating] = useState(false);
    
    // Navigation preloader for kanban data
    const { handleMouseEnter, handleMouseLeave, handleClick } = useNavigationPreloader({
        hoverDelay: 300,
        enabled: true
    });

    useEffect(() => {
        // Map paths to page names
        const pathToPage: { [key: string]: string } = {
            '/': 'dashboard',
            '/kanban': 'dealflow',
            '/connector': 'connector',
            '/docs': 'documentation',
            '/settings': 'settings',
            '/calendar': 'calendar',
            '/archive': 'archive'
        };
        
        // Only update if we're not in the middle of a navigation action
        if (!isNavigating) {
            const page = pathToPage[location.pathname];
            // If the path is not in our mapping, clear the current page selection
            onPageChange(page || '');
        }
    }, [location.pathname, currentPage, onPageChange, isNavigating]);

    const handlePageChange = (page: string) => {
        setIsNavigating(true);  // Set flag before navigation
        
        // Trigger preload on click for kanban
        handleClick(page === 'dealflow' ? '/kanban' : `/${page}`);
        
        onPageChange(page);
        switch (page) {
            case 'dashboard':
                navigate('/');
                break;
            case 'dealflow':
                navigate('/kanban');
                break;
            case 'connector':
                navigate('/connector');
                break;
            case 'documentation':
                navigate('/docs');
                break;
            case 'settings':
                navigate('/settings');
                break;
            case 'calendar':
                navigate('/calendar');
                break;
            case 'archive':
                navigate('/archive');
                break;
        }
        // Reset the flag after a short delay to allow for the navigation to complete
        setTimeout(() => setIsNavigating(false), 100);
    };

    return (
        <div className={`h-100vh shrink-0 ${
            isOpen ? 'w-[250px]' : 'w-[40px]'
        } ${isDarkMode ? 'bg-gray-900' : 'bg-gray-100'} shadow-sm transition-all duration-500 ease-in-out relative overflow-hidden`}>
            <div className={`flex flex-col h-full ${
                isOpen ? 'w-[250px] opacity-100' : 'w-0 opacity-0'
            } transition-all duration-500 ease-in-out`}>
                <div className="p-6 flex-row">
                    <h1 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>VC</h1>
                    <button onClick={onToggle} className={`absolute right-4 top-6 ${isDarkMode ? 'text-gray-400 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'}`}>
                        <ChevronLeft className="w-5 h-5" />
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto p-6">
                    <div className="space-y-6">
                        <div className="space-y-2">
                            <button 
                                onClick={() => handlePageChange('dashboard')}
                                className={`flex items-center gap-2 w-full whitespace-nowrap p-2 rounded-md border ${
                                    currentPage && currentPage === 'dashboard' 
                                        ? (isDarkMode ? 'bg-green-900 border-green-800' : 'bg-green-200 border-green-300') 
                                        : (isDarkMode ? 'border-transparent' : 'border-transparent')
                                } ${isDarkMode ? 'text-gray-300 hover:text-white' : 'text-gray-700 hover:text-gray-900'}`}
                            >
                                <Home className="w-5 h-5" />
                                <span>Dashboard</span>
                            </button>
                            <h3 className={`text-sm font-medium pt-4 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Deal Management</h3>
                            <button 
                                onClick={() => handlePageChange('dealflow')}
                                onMouseEnter={() => handleMouseEnter('dealflow')}
                                onMouseLeave={handleMouseLeave}
                                className={`flex items-center gap-2 w-full whitespace-nowrap p-2 rounded-md border ${
                                    currentPage && currentPage === 'dealflow' 
                                        ? (isDarkMode ? 'bg-green-900 border-green-800' : 'bg-green-200 border-green-300') 
                                        : (isDarkMode ? 'border-transparent' : 'border-transparent')
                                } ${isDarkMode ? 'text-gray-300 hover:text-white' : 'text-gray-700 hover:text-gray-900'}`}
                            >
                                <LayoutGrid className="w-5 h-5" />
                                <span>Deal Pipeline</span>
                            </button>
                            <button 
                                onClick={() => handlePageChange('archive')}
                                className={`flex items-center gap-2 w-full whitespace-nowrap p-2 rounded-md border ${
                                    currentPage && currentPage === 'archive' 
                                        ? (isDarkMode ? 'bg-green-900 border-green-800' : 'bg-green-200 border-green-300') 
                                        : (isDarkMode ? 'border-transparent' : 'border-transparent')
                                } ${isDarkMode ? 'text-gray-300 hover:text-white' : 'text-gray-700 hover:text-gray-900'}`}
                            >
                                <Archive className="w-5 h-5" />
                                <span>Archived Deals</span>
                            </button>
                            <button 
                                onClick={() => handlePageChange('calendar')}
                                className={`flex items-center gap-2 w-full whitespace-nowrap p-2 rounded-md border ${
                                    currentPage && currentPage === 'calendar' 
                                        ? (isDarkMode ? 'bg-green-900 border-green-800' : 'bg-green-200 border-green-300') 
                                        : (isDarkMode ? 'border-transparent' : 'border-transparent')
                                } ${isDarkMode ? 'text-gray-300 hover:text-white' : 'text-gray-700 hover:text-gray-900'}`}
                            >
                                <Calendar className="w-5 h-5" />
                                <span>Calendar</span>
                            </button>
                            <button 
                                onClick={() => handlePageChange('connector')}
                                className={`flex items-center gap-2 w-full whitespace-nowrap p-2 rounded-md border ${
                                    currentPage && currentPage === 'connector' 
                                        ? (isDarkMode ? 'bg-green-900 border-green-800' : 'bg-green-200 border-green-300') 
                                        : (isDarkMode ? 'border-transparent' : 'border-transparent')
                                } ${isDarkMode ? 'text-gray-300 hover:text-white' : 'text-gray-700 hover:text-gray-900'}`}
                            >
                                <Plug className="w-5 h-5" />
                                <span>Connector</span>
                            </button>
                            <h3 className={`text-sm font-medium pt-4 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Configuration</h3>
                            <button 
                                onClick={() => handlePageChange('documentation')}
                                className={`flex items-center gap-2 w-full whitespace-nowrap p-2 rounded-md border ${
                                    currentPage && currentPage === 'documentation' 
                                        ? (isDarkMode ? 'bg-green-900 border-green-800' : 'bg-green-200 border-green-300') 
                                        : (isDarkMode ? 'border-transparent' : 'border-transparent')
                                } ${isDarkMode ? 'text-gray-300 hover:text-white' : 'text-gray-700 hover:text-gray-900'}`}
                            >
                                <Book className="w-5 h-5" />
                                <span>Documentation</span>
                            </button>
                            <button 
                                onClick={() => handlePageChange('settings')}
                                className={`flex items-center gap-2 w-full whitespace-nowrap p-2 rounded-md border ${
                                    currentPage && currentPage === 'settings' 
                                        ? (isDarkMode ? 'bg-green-900 border-green-800' : 'bg-green-200 border-green-300') 
                                        : (isDarkMode ? 'border-transparent' : 'border-transparent')
                                } ${isDarkMode ? 'text-gray-300 hover:text-white' : 'text-gray-700 hover:text-gray-900'}`}
                            >
                                <Settings className="w-5 h-5" />
                                <span>Settings</span>
                            </button>
                        </div>
                    </div>
                </div>
                <div className="p-4">
                    {showPromoCard && (
                        <div className={`transition-opacity duration-500 ${isOpen ? 'opacity-100' : 'opacity-0'}`}>
                            <PromoCard 
                                title="Complete your profile" 
                                description="Complete the steps below to get started" 
                                buttonText="Account Page" 
                                buttonLink="/account"
                                percentage={70} 
                                onClose={() => setShowPromoCard(false)}
                            />
                        </div>
                    )}
                </div>
                <div className={`flex flex-col gap-4 p-6 ${isDarkMode ? '' : 'border-t border-gray-300'}`}>
                    <div 
                        data-profile-button
                        className={`flex items-center gap-2 min-w-[200px] cursor-pointer hover:bg-gray-200 rounded-lg p-2 transition-colors ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-200'}`}
                        onClick={(e) => {
                            e.stopPropagation();
                            setShowProfileCard(!showProfileCard);
                        }}
                    >
                        <div className="w-10 h-10 rounded-full bg-gray-500 flex items-center justify-center text-white">
                            {user?.user_metadata?.avatar_url ? (
                                <img 
                                    src={user.user_metadata.avatar_url} 
                                    alt="Profile" 
                                    className="w-10 h-10 rounded-full"
                                />
                            ) : (
                                <User className="w-5 h-5 text-white" />
                            )}
                        </div>
                        <div className="flex-1">
                            <p className={`text-sm font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                                {user?.user_metadata?.display_name || 'Unknown User'}
                            </p>
                            <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                {user?.email} 
                            </p>
                        </div>
                    </div>
                    {showProfileCard && <ProfileCard
                        name={user?.user_metadata?.display_name || 'Unknown User'}
                        email={user?.email || ''}
                        onClose={() => setShowProfileCard(false)}
                        onLogout={logout}
                        avatar={user?.user_metadata?.avatar_url || ''}
                        isDarkMode={isDarkMode}
                    />}
                </div>
            </div>

            {!isOpen && (
                <button 
                    onClick={onToggle}
                    className="absolute top-0 left-0 w-full h-16 flex items-center justify-center text-gray-500 hover:text-gray-700"
                >
                    <ChevronRight className="w-5 h-5" />
                </button>
            )}
        </div>
    );
}
