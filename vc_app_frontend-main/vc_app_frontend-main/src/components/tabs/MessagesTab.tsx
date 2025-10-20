import { Paperclip, Send } from 'lucide-react';
import { useState } from 'react';
import { Deal } from '../../types';
import { messages } from '../../data';
import Messages from './Messages';

export const MessagesTab = ({ isDarkMode, deal }: { isDarkMode: boolean; deal: Deal }) => {
  // Show empty state for deals that haven't been AI-filled yet (exclude industry and stage since they're populated during creation)
  const isEmpty = !deal.amount && !deal.location;
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [selectedTab, setSelectedTab] = useState('all');

  const handleConversationClick = (conversation: string) => {
    setSelectedConversation(conversation);
  };

  const conversationTabs = [
    { id: 'all', label: 'All' },
    { id: 'internal', label: 'Internal' },
    { id: 'founders', label: 'Founders' }
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-350px)]">
      <div className="font-semibold mb-4">Messages</div>
      {/* Conversation Selector */}
      <div className={`flex flex-row gap-2 overflow-x-auto mb-4 rounded-lg p-1 ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'}`}>
        {conversationTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSelectedTab(tab.id)}
            className={`px-2 py-1 rounded-lg transition-colors ${
              selectedTab === tab.id
                ? `${isDarkMode 
                    ? 'bg-emerald-600 text-white' 
                    : 'bg-emerald-500 text-white'
                  }`
                : `${isDarkMode
                    ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {/* Conversation */}
      <div className="flex-1 overflow-y-auto mb-4">
        {isEmpty ? (
          <div className={`flex items-center justify-center gap-3 p-4 border rounded-lg border-dashed ${
            isDarkMode ? 'border-gray-600 text-gray-400' : 'border-gray-300 text-gray-500'
          }`}>
            <span className="text-sm">No messages yet</span>
          </div>
        ) : (
          <Messages messages={messages} isDarkMode={isDarkMode}/>
        )}
      </div>
      <div className="sticky bottom-4 w-full lg:w-[70%] mx-auto">
        <div className={`flex items-center gap-2 w-full rounded-lg ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
          <div className="relative flex-1">
            <input 
              type="text" 
              placeholder="Message" 
              className={`w-full p-3 pr-10 border ${isDarkMode ? 'border-gray-700' : 'border-gray-300'} rounded-md ${isDarkMode ? 'bg-gray-800 text-gray-200' : 'bg-white text-gray-900'}`} 
            />
            <button className={`absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 ${isDarkMode ? 'text-gray-400 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'}`}>
              <Paperclip className="w-4 h-4" />
            </button>
          </div>
          <button className={`flex items-center gap-2 text-sm transition-colors ${
            isDarkMode 
              ? 'text-gray-400 hover:text-gray-300' 
              : 'text-emerald-600 hover:text-emerald-700'
          }`}>
            <Send className="w-4 h-4" />
            Send
          </button>
        </div>
      </div>
    </div>
  );
}