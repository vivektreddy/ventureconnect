import { useState } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, startOfWeek, endOfWeek } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { calendarEvents } from '../data';

export default function CalendarLarge({ isDarkMode }: { isDarkMode: boolean }) {
    const [currentDate, setCurrentDate] = useState(new Date());

    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const calendarStart = startOfWeek(monthStart);
    const calendarEnd = endOfWeek(monthEnd);

    const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

    const goToPreviousMonth = () => {
        setCurrentDate(subMonths(currentDate, 1));
    };

    const goToNextMonth = () => {
        setCurrentDate(addMonths(currentDate, 1));
    };

    const goToToday = () => {
        setCurrentDate(new Date());
    };

    // Get events for a specific day
    const getEventsForDay = (day: Date) => {
        return calendarEvents.filter(event => isSameDay(event.date, day));
    };

    // Get color for event type
    const getEventColor = (type: string) => {
        if (isDarkMode) {
            switch (type) {
                case 'Founder Call':
                    return 'bg-blue-900/50 text-blue-200 border-blue-700';
                case 'Deal Close':
                    return 'bg-green-900/50 text-green-200 border-green-700';
                case 'Diligence Review':
                    return 'bg-purple-900/50 text-purple-200 border-purple-700';
                case 'IC Meeting':
                    return 'bg-orange-900/50 text-orange-200 border-orange-700';
                default:
                    return 'bg-gray-800 text-gray-200 border-gray-600';
            }
        } else {
            switch (type) {
                case 'Founder Call':
                    return 'bg-blue-100 text-blue-800 border-blue-200';
                case 'Deal Close':
                    return 'bg-green-100 text-green-800 border-green-200';
                case 'Diligence Review':
                    return 'bg-purple-100 text-purple-800 border-purple-200';
                case 'IC Meeting':
                    return 'bg-orange-100 text-orange-800 border-orange-200';
                default:
                    return 'bg-gray-100 text-gray-800 border-gray-200';
            }
        }
    };

    return (
        <div className={`h-full w-full flex flex-col rounded-lg shadow-sm border ${isDarkMode ? 'bg-gray-950 border-gray-700' : 'bg-white border-gray-200'}`}>
            {/* Header */}
            <div className={`flex items-center justify-between p-4 border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                <h2 className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    {format(currentDate, 'MMMM yyyy')}
                </h2>
                <div className="flex items-center gap-2">
                    <button
                        onClick={goToPreviousMonth}
                        className={`p-2 hover:bg-gray-100 rounded-lg transition-colors ${isDarkMode ? 'text-gray-300 hover:bg-gray-800' : 'text-gray-900'}`}
                        aria-label="Previous month"
                    >
                        <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                        onClick={goToToday}
                        className="px-3 py-1 text-sm bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors"
                    >
                        Today
                    </button>
                    <button
                        onClick={goToNextMonth}
                        className={`p-2 hover:bg-gray-100 rounded-lg transition-colors ${isDarkMode ? 'text-gray-300 hover:bg-gray-800' : 'text-gray-900'}`}
                        aria-label="Next month"
                    >
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Calendar Grid */}
            <div className="flex-1 flex flex-col">
                {/* Day headers */}
                <div className={`grid grid-cols-7 gap-px ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'}`}>
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                        <div
                            key={day}
                            className={`p-3 text-center text-sm font-medium ${isDarkMode ? 'bg-gray-800 text-gray-300' : 'bg-gray-50 text-gray-500'}`}
                        >
                            {day}
                        </div>
                    ))}
                </div>

                {/* Calendar days */}
                <div className={`flex-1 grid grid-cols-7 gap-px ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'}`}>
                    {days.map((day) => {
                        const isCurrentMonth = isSameMonth(day, currentDate);
                        const isToday = isSameDay(day, new Date());
                        const isSelected = isSameDay(day, currentDate);
                        const dayEvents = getEventsForDay(day);

                        return (
                            <div
                                key={day.toString()}
                                className={`
                                    p-2 min-h-[80px] flex flex-col
                                    ${!isCurrentMonth ? (isDarkMode ? 'text-gray-600' : 'text-gray-400') : isDarkMode ? 'text-gray-200' : 'text-gray-900'}
                                    ${isToday || isSelected ? (isDarkMode ? 'bg-green-900/30' : 'bg-green-50') : isDarkMode ? 'bg-gray-900' : 'bg-white'}
                                    ${isDarkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-50'} transition-colors cursor-pointer
                                `}
                                onClick={() => setCurrentDate(day)}
                            >
                                <span className={`
                                    text-sm font-medium mb-1
                                    ${isToday ? 'bg-green-500 text-white rounded-full w-6 h-6 flex items-center justify-center' : ''}
                                `}>
                                    {format(day, 'd')}
                                </span>
                                
                                {/* Event indicators */}
                                <div className="flex-1 space-y-1">
                                    {dayEvents.slice(0, 2).map((event) => (
                                        <div
                                            key={event.id}
                                            className={`
                                                text-xs px-2 py-1 rounded border
                                                ${getEventColor(event.type)}
                                                truncate
                                            `}
                                            title={`${event.title} (${event.startTime})`}
                                        >
                                            {event.title}
                                        </div>
                                    ))}
                                    {dayEvents.length > 2 && (
                                        <div className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} px-2`}>
                                            +{dayEvents.length - 2} more
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}