import { User, LogOut } from "lucide-react";
import { useRef, useEffect } from "react";
import { Link } from "react-router-dom";

interface ProfileCardProps {
    name: string;
    email: string;
    onClose: () => void;
    onLogout: () => void;
    avatar: string;
    isDarkMode: boolean;
}

export const ProfileCard = ({ name, email, onClose, onLogout, isDarkMode, avatar }: ProfileCardProps) => {
    const cardRef = useRef<HTMLDivElement>(null);
    
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            // Ignore clicks on the profile button
            const profileButton = document.querySelector('[data-profile-button]');
            if (profileButton?.contains(event.target as Node)) {
                return;
            }

            if (cardRef.current && !cardRef.current.contains(event.target as Node)) {
                onClose();
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [onClose]);

    return (
        <div 
            ref={cardRef}
            className={`fixed bottom-24 left-6 z-50 rounded-lg shadow-lg p-4 w-[240px] border ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}
        >
            <div className="flex items-center justify-between mb-4">
                <Link to="/account" className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                        {avatar ? (
                            <img src={avatar} alt="Profile" className="w-10 h-10 rounded-full" />
                        ) : (
                            <User className="w-5 h-5 text-gray-500" />
                        )}
                    </div>
                    <div>
                        <p className={`text-sm font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{name}</p>
                        <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{email}</p>
                    </div>
                </Link>
            </div>
            <button 
                onClick={onLogout}
                className={`flex items-center gap-2 text-sm ${isDarkMode ? 'text-gray-400 hover:text-white hover:bg-gray-700' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'} w-full p-2 rounded-md`}
            >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
            </button>
        </div>
    )
}