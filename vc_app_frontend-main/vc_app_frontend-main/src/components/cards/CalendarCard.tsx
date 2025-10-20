import { format } from 'date-fns';
import { ChevronRight } from 'lucide-react';
import React from 'react';
import { CalendarEvent } from '../../types';
import { Eye, Lock, Clock, Users } from 'lucide-react';

interface CalendarCardProps {
  event: CalendarEvent;
  isDarkMode: boolean;
  onClick: () => void;
  hideAttendees?: boolean;
}

const CalendarCard: React.FC<CalendarCardProps> = ({ event, isDarkMode, onClick, hideAttendees }) => {
  return (
    <div className={`flex items-start gap-3 rounded-lg border p-3 py-4 hover:shadow-md transition-shadow cursor-pointer ${
      isDarkMode 
        ? 'bg-gray-900 border-gray-700 text-white hover:bg-gray-800' 
        : 'bg-white border-gray-200 text-gray-900 hover:bg-gray-50'
    }`} onClick={onClick}>        
      {/* Time and Date - Fixed width */}
      <div className="flex-shrink-0 w-16 flex flex-col items-center text-center">
        <div className={`text-xs font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
          {format(event.date, 'MMM dd')}
        </div>
        <div className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
          {format(event.date, 'HH:mm')}
        </div>
      </div>

      {/* Event Details - Flexible but with constraints */}
      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <div className="flex items-start gap-2">
          {/* Event Type Badge - Fixed width */}
          <div className={`flex-shrink-0 px-2 py-1 rounded-full text-xs font-medium text-center ${
            isDarkMode 
              ? 'bg-green-900 text-green-300' 
              : 'bg-green-100 text-green-700'
          }`}>
            {event.type}
          </div>
          
          {/* Privacy Badge - Fixed width */}
          <div className={`flex-shrink-0 w-16 flex items-center justify-center gap-1 px-2 py-1 rounded text-xs ${
            isDarkMode 
              ? 'bg-gray-800 text-gray-300' 
              : 'bg-gray-100 text-gray-600'
          }`}>
            {event.privacy === 'public' ? <Eye className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
            {event.privacy}
          </div>
        </div>

        <h3 className={`font-semibold text-sm ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
          {event.title}
        </h3>
        <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
          {event.description}
        </p>
        
        {/* Attendees */}
        {!hideAttendees && event.attendees.length > 0 && (
          <div className="flex flex-wrap gap-1">
            <span className={`text-xs font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
              Attendees:
            </span>
            {event.attendees.map((attendee, index) => (
              <span key={attendee} className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                {attendee}{index < event.attendees.length - 1 ? ',' : ''}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Action Arrow - Fixed width */}
      <div className="flex-shrink-0 w-6 flex items-center justify-center">
        <ChevronRight className={`w-4 h-4 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`} />
      </div>
    </div>
  );
};

export default CalendarCard;
