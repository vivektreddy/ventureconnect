import React, { useState } from 'react';
import CalendarCard from '../components/cards/CalendarCard';
import { calendarEvents } from '../data';
import { Building2, Calendar as CalendarIcon, Search } from 'lucide-react';
import CreateEvent from '../components/modals/CreateEvent';
import { AppointmentScheduler } from '../components/modals/AppointmentScheduler';
import { CalendarEvent } from '../types';
import { PageBase } from '../components/page/PageBase';
import { PageHeader } from '../components/page/PageHeader';
import { PageMenu } from '../components/page/PageMenu';
import CalendarLarge from '../components/CalendarLarge';

const Calendar: React.FC<{ isDarkMode: boolean }> = ({ isDarkMode }) => {
  const [viewMode, setViewMode] = useState<'organization' | 'personal'>('organization');
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);

  const handleCreateEvent = (event: CalendarEvent) => {
    console.log('Creating event:', event);
    // Add your logic to create the event here
  };

  const handleCardClick = (event: CalendarEvent) => {
    setSelectedEvent(event);
  };

  return (
    <PageBase isDarkMode={isDarkMode}>
      <PageHeader isDarkMode={isDarkMode} title="Calendar">
          <button className={`px-4 py-2 rounded-md border ${
            isDarkMode 
              ? 'bg-green-900 border-green-700 hover:bg-green-800' 
              : 'bg-green-200 border-green-300 hover:bg-green-300'
          }`}
            onClick={() => setSelectedEvent(null)}
          >
            Add Event
          </button>
      </PageHeader>
      <PageMenu isDarkMode={isDarkMode} searchPlaceholder="Search events">
              <button 
                onClick={() => setViewMode('organization')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  isDarkMode 
                    ? 'hover:bg-gray-700 text-gray-300 hover:text-white' 
                    : 'hover:bg-gray-100 text-gray-600 hover:text-gray-900'
                }`}
              >
                Organization
              </button>
              <button 
                onClick={() => setViewMode('personal')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  isDarkMode 
                    ? 'hover:bg-gray-700 text-gray-300 hover:text-white' 
                    : 'hover:bg-gray-100 text-gray-600 hover:text-gray-900'
                }`}
              >
                My Calendar
              </button>
        </PageMenu>
        <div className="flex flex-col lg:flex-row h-full overflow-hidden">
          <div className="flex flex-col w-full lg:w-1/3 lg:max-w-1/3 lg:min-w-1/3 overflow-y-auto border-b lg:border-b-0 lg:border-r">
            <div className="p-4 lg:p-6 flex flex-col gap-4 w-full">
                {calendarEvents.map((event) => (
                  <CalendarCard key={event.id} event={event} isDarkMode={isDarkMode} onClick={() => handleCardClick(event)}/>
                ))}
            </div>
          </div>
          <div className="flex flex-col flex-1 p-4 lg:p-6">
            <CalendarLarge isDarkMode={isDarkMode} />
          </div>
        </div>
      {selectedEvent && (
        <AppointmentScheduler 
          selectedEvent={selectedEvent}
          onClose={() => setSelectedEvent(null)} 
          isDarkMode={isDarkMode}
        />
      )}
    </PageBase>
  );
};

export default Calendar;