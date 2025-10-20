import React from "react";

interface CalendarProps {
  mode: "single";
  selected?: Date;
  className?: string;
}

export const Calendar: React.FC<CalendarProps> = ({ mode, selected, className = "" }) => {
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();
  
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay();
  
  const days = [];
  
  // Add empty cells for days before the first day of the month
  for (let i = 0; i < firstDayOfMonth; i++) {
    days.push(<div key={`empty-${i}`} className="h-8 w-8"></div>);
  }
  
  // Add days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    const isSelected = selected && selected.getDate() === day && 
                      selected.getMonth() === currentMonth && 
                      selected.getFullYear() === currentYear;
    const isToday = today.getDate() === day && 
                   today.getMonth() === currentMonth && 
                   today.getFullYear() === currentYear;
    
    days.push(
      <div
        key={day}
        className={`h-8 w-8 flex items-center justify-center text-sm cursor-pointer hover:bg-gray-100 rounded ${
          isSelected ? 'bg-green-600 text-white' : isToday ? 'bg-green-100 text-green-600' : ''
        }`}
      >
        {day}
      </div>
    );
  }
  
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  
  return (
    <div className={`p-3 ${className}`}>
      <div className="mb-4 text-center font-semibold">
        {monthNames[currentMonth]} {currentYear}
      </div>
      <div className="grid grid-cols-7 gap-1 mb-2">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
          <div key={day} className="h-8 w-8 flex items-center justify-center text-xs font-medium text-gray-500">
            {day}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {days}
      </div>
    </div>
  );
}; 