import React from "react";

interface ButtonProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  variant?: "default" | "link" | "outline" | "ghost";
  size?: "default" | "sm";
  isDarkMode?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  className = "", 
  onClick,
  variant = "default",
  size = "default",
  isDarkMode = false
}) => {
  const baseClasses = "inline-flex items-center justify-center rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2";
  
  const variantClasses = {
    default: isDarkMode 
      ? "bg-green-600 text-white hover:bg-green-700 focus:ring-green-500 shadow-lg shadow-green-600/25" 
      : "bg-green-600 text-white hover:bg-green-700 focus:ring-green-500 shadow-lg shadow-green-600/25",
    link: isDarkMode 
      ? "text-green-400 hover:text-green-300 hover:bg-green-900/20 bg-transparent focus:ring-green-500" 
      : "text-green-600 hover:text-green-700 hover:bg-green-50 bg-transparent focus:ring-green-500",
    outline: isDarkMode 
      ? "border border-gray-600 text-gray-300 hover:bg-gray-700 hover:border-gray-500 focus:ring-gray-500" 
      : "border border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 focus:ring-gray-500",
    ghost: isDarkMode 
      ? "text-gray-300 hover:text-white hover:bg-gray-700 focus:ring-gray-500" 
      : "text-gray-700 hover:text-gray-900 hover:bg-gray-100 focus:ring-gray-500"
  };
  
  const sizeClasses = {
    default: "px-4 py-2 text-sm",
    sm: "px-3 py-1.5 text-xs"
  };

  const ringOffsetClasses = isDarkMode ? "focus:ring-offset-gray-800" : "focus:ring-offset-white";

  return (
    <button 
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${ringOffsetClasses} ${className}`}
      onClick={onClick}
    >
      {children}
    </button>
  );
}; 