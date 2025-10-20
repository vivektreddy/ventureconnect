import React from "react";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  isDarkMode?: boolean;
}

export const Card: React.FC<CardProps> = ({ children, className = "", isDarkMode = false }) => {
  return (
    <div className={`rounded-xl shadow-lg border transition-all duration-200 ${
      isDarkMode 
        ? 'bg-gray-800 border-gray-700 shadow-gray-900/50' 
        : 'bg-white border-gray-200 shadow-gray-200/50'
    } ${className}`}>
      {children}
    </div>
  );
};

interface CardContentProps {
  children: React.ReactNode;
  className?: string;
}

export const CardContent: React.FC<CardContentProps> = ({ children, className = "" }) => {
  return (
    <div className={`${className}`}>
      {children}
    </div>
  );
}; 