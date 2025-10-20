import { Calendar } from 'lucide-react';
import { Deal } from '../../types';
import CalendarCard from '../cards/CalendarCard';
import { calendarEvents } from '../../data';
import { useNavigate } from 'react-router-dom';

export const Appointments = ({ isDarkMode, deal }: { isDarkMode: boolean; deal: Deal }) => {
  const navigate = useNavigate();
  // Only show empty states if the deal has no operational data (exclude industry and stage since they're populated during creation)
  const isEmpty = !deal.amount && !deal.location;

  const handleCalendarEventClick = () => {
    navigate('/calendar');
  };

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">Upcoming Appointments</h2>
          <button className={`text-emerald-500 hover:text-emerald-600 flex items-center gap-2 text-sm ${isDarkMode ? 'text-gray-400 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'}`}>
            <Calendar className="w-4 h-4" />
            Create appointment
          </button>
        </div>
        {isEmpty ? (
          <div className={`flex items-center justify-center gap-3 p-4 border rounded-lg border-dashed ${
            isDarkMode ? 'border-gray-600 text-gray-400' : 'border-gray-300 text-gray-500'
          }`}>
            <span className="text-sm">No appointments scheduled</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Upcoming appointment */}
            {calendarEvents.map((event) => (
              <CalendarCard key={event.id} event={event} isDarkMode={isDarkMode} onClick={handleCalendarEventClick}/>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}