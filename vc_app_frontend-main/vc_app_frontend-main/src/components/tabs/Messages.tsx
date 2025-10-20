import React from 'react';
import { messages } from '../../data';
import { MessageCircle } from 'lucide-react';
import MessageBubble from '../cards/MessageCard';
import { Message } from '../../types';

interface MessagesProps {
  messages: Message[];
  isDarkMode: boolean;
}

export default function Messages({ messages, isDarkMode }: MessagesProps) {
  return (
    <div className="flex flex-col gap-4">
      {messages.map((message) => (
        <MessageBubble key={message.id} message={message} isDarkMode={isDarkMode} />
      ))}
    </div>
  );
}
