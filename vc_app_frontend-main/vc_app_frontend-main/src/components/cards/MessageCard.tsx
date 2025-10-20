import React from 'react';
import { Message } from '../../types';
import { UserCircle } from 'lucide-react';

interface MessageProps {
  message: Message;
  isDarkMode: boolean;
}

const MessageBubble: React.FC<MessageProps> = ({ message, isDarkMode }) => {
  return (
    <div className={`flex items-start gap-2 ${message.sender === 'user' ? 'justify-end' : 'justify-start'} w-full`}>
      <div className={`flex items-start gap-2 ${
        message.sender === 'user' 
          ? isDarkMode ? 'bg-gray-800' : 'bg-gray-50'
          : isDarkMode ? 'bg-emerald-900' : 'bg-green-50'
      } p-3 rounded-lg max-w-[80%] md:max-w-[70%]`}>
        {message.sender !== 'user' && (
          <UserCircle className={`w-6 h-6 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} flex-shrink-0`} />
        )}

        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <span className={`text-sm font-medium ${isDarkMode ? 'text-gray-200' : 'text-gray-900'}`}>
              {message.sender === 'user' ? 'You' : 'Daniel Mitchell'}
            </span>
            <span className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              {message.timestamp}
            </span>
          </div>
          <div className={`text-sm break-words ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
            {message.content}
          </div>
        </div>
        
        {message.sender === 'user' && (
          <UserCircle className={`w-6 h-6 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} flex-shrink-0`} />
        )}
      </div>
    </div>
  );
};

export default MessageBubble;

