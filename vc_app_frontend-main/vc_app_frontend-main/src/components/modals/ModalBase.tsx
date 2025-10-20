import { Minimize } from 'lucide-react';
import { Maximize } from 'lucide-react';
import { X } from 'lucide-react';
import React from 'react';

export function ModalBase({ 
  onClose, 
  isDarkMode, 
  children 
}: {
  onClose: () => void, 
  isDarkMode: boolean,
  children: React.ReactNode
}) {
    const [isExpanded, setIsExpanded] = React.useState(false);
    const [isOpen, setIsOpen] = React.useState(false);
  
    // Add effect to trigger animation on mount
    React.useEffect(() => {
      requestAnimationFrame(() => {
        setIsOpen(true);
      });
    }, []);
  
    // Handle close with animation
    const handleClose = () => {
      setIsOpen(false);
      setTimeout(onClose, 200); // Wait for animation to complete
    };

    return (
        <div 
        className={`fixed inset-0 bg-black/30 backdrop-blur-sm transition-opacity duration-200 ${
            isOpen ? 'opacity-100' : 'opacity-0'
        }`} 
        onClick={handleClose}
        >
            <div 
                className={`fixed top-1/2 left-1/2 transform -translate-x-1/2 transition-all duration-200 ${
                isOpen ? '-translate-y-1/2 opacity-100 scale-100' : '-translate-y-1/2 opacity-0 scale-95'
                } ${
                isExpanded ? 'w-[100%] h-[100%]' : 'w-[85%] h-[85%]'
                } ${isDarkMode ? 'bg-gray-800' : 'bg-white'} shadow-lg flex flex-col rounded-lg`}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header - Close and expand buttons */}
                <div className={`p-6 ${isDarkMode ? 'border-gray-700' : 'border-gray-200'} border-b flex justify-between`}>
                <button 
                    onClick={() => setIsExpanded(!isExpanded)} 
                    className={`${isDarkMode ? 'text-gray-400 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'}`}
                >
                    {isExpanded ? (
                    <Minimize className="w-5 h-5" />
                    ) : (
                    <Maximize className="w-5 h-5" />
                    )}
                </button>
                <button onClick={handleClose} className={`${isDarkMode ? 'text-gray-400 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'}`}>
                    <X className="w-5 h-5" />
                </button>
                </div>

                {/* Main Content */}
                <div className="flex flex-1 overflow-hidden">
                    {children}
                </div>
            </div>
        </div>

    );
}