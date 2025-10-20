import React from 'react';
import { Search, Bell, Settings, User, Menu } from 'lucide-react';

interface HeaderProps {
  onMenuClick: () => void;
}

export function Header({ onMenuClick }: HeaderProps) {
  return (
    <header className="bg-white border-b h-[73px]">
      <div className="flex items-center justify-between px-6 h-full">
        <div className="flex items-center gap-8">
          <h1 className="text-2xl font-bold">VC</h1>
          
        </div>
        <div className="flex items-center gap-4">
          <button className="p-2 text-gray-500 hover:text-gray-700">
            <Bell className="w-5 h-5" />
          </button>
          <button className="p-2 text-gray-500 hover:text-gray-700">
            <Settings className="w-5 h-5" />
          </button>
          <button className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
            <User className="w-5 h-5 text-gray-600" />
          </button>
          <button onClick={onMenuClick} className="text-gray-500 hover:text-gray-700">
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
}