import React, { useState } from 'react';
import { ModalBase } from './ModalBase';
import { CalendarEvent } from '../../types';

export function AppointmentScheduler({ 
  selectedEvent, 
  onClose, 
  isDarkMode 
}: {
  selectedEvent: CalendarEvent | null, 
  onClose: () => void, 
  isDarkMode: boolean
}) {
  const [formData, setFormData] = useState({
    title: selectedEvent?.title || '',
    guests: selectedEvent?.guests?.join(', ') || '',
    date: selectedEvent?.date || '',
    startTime: selectedEvent?.startTime || '',
    endTime: selectedEvent?.endTime || '',
    meetingLink: selectedEvent?.meetingLink || '',
    description: selectedEvent?.description || '',
    visibility: selectedEvent?.visibility || 'private',
    tags: selectedEvent?.tags || [] as string[]
  });
  const [currentTag, setCurrentTag] = useState('');

  const handleTagAdd = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && currentTag.trim()) {
      setFormData({
        ...formData,
        tags: [...formData.tags, currentTag.trim()]
      });
      setCurrentTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter(tag => tag !== tagToRemove)
    });
  };

  const handleStartTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newStartTime = e.target.value;
    let newEndTime = formData.endTime;

    if (newStartTime && !formData.endTime) {
      const startDate = new Date(`2000-01-01T${newStartTime}`);
      startDate.setMinutes(startDate.getMinutes() + 30);
      newEndTime = startDate.toTimeString().slice(0, 5);
    }

    setFormData({
      ...formData,
      startTime: newStartTime,
      endTime: newEndTime
    });
  };

  return (
    <ModalBase onClose={onClose} isDarkMode={isDarkMode}>
      <div className={`p-6 space-y-4 rounded-lg w-full ${isDarkMode ? 'text-gray-100' : 'text-gray-800'}`}>
        <h1 className={`text-2xl font-bold mb-6 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Schedule Appointment</h1>
        
        <div className="space-y-4">
          <input
            type="text"
            placeholder="Title"
            className={`w-full p-2.5 rounded-lg border ${
              isDarkMode 
                ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                : 'bg-white border-gray-300 placeholder-gray-500'
            } focus:ring-2 focus:ring-green-500 focus:border-transparent`}
            value={formData.title}
            onChange={(e) => setFormData({...formData, title: e.target.value})}
          />

          <input
            type="text"
            placeholder="Guests (comma separated)"
            className={`w-full p-2.5 rounded-lg border ${
              isDarkMode 
                ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                : 'bg-white border-gray-300 placeholder-gray-500'
            } focus:ring-2 focus:ring-green-500 focus:border-transparent`}
            value={formData.guests}
            onChange={(e) => setFormData({...formData, guests: e.target.value})}
          />

          <div className="grid grid-cols-3 gap-4">
            <input
              type="date"
              className={`p-2.5 rounded-lg border ${
                isDarkMode 
                  ? 'bg-gray-700 border-gray-600 text-white' 
                  : 'bg-white border-gray-300'
              } focus:ring-2 focus:ring-green-500 focus:border-transparent`}
              value={formData.date}
              onChange={(e) => setFormData({...formData, date: e.target.value})}
            />
            <input
              type="time"
              className={`p-2.5 rounded-lg border ${
                isDarkMode 
                  ? 'bg-gray-700 border-gray-600 text-white' 
                  : 'bg-white border-gray-300'
              } focus:ring-2 focus:ring-green-500 focus:border-transparent`}
              value={formData.startTime}
              onChange={handleStartTimeChange}
            />
            <input
              type="time"
              className={`p-2.5 rounded-lg border ${
                isDarkMode 
                  ? 'bg-gray-700 border-gray-600 text-white' 
                  : 'bg-white border-gray-300'
              } focus:ring-2 focus:ring-green-500 focus:border-transparent`}
              value={formData.endTime}
              onChange={(e) => setFormData({...formData, endTime: e.target.value})}
            />
          </div>

          <input
            type="url"
            placeholder="Meeting Link"
            className={`w-full p-2.5 rounded-lg border ${
              isDarkMode 
                ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                : 'bg-white border-gray-300 placeholder-gray-500'
            } focus:ring-2 focus:ring-green-500 focus:border-transparent`}
            value={formData.meetingLink}
            onChange={(e) => setFormData({...formData, meetingLink: e.target.value})}
          />

          <textarea
            placeholder="Description"
            className={`w-full p-2.5 rounded-lg border ${
              isDarkMode 
                ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                : 'bg-white border-gray-300 placeholder-gray-500'
            } focus:ring-2 focus:ring-green-500 focus:border-transparent h-24`}
            value={formData.description}
            onChange={(e) => setFormData({...formData, description: e.target.value})}
          />

          <select
            className={`w-full p-2.5 rounded-lg border ${
              isDarkMode 
                ? 'bg-gray-700 border-gray-600 text-white' 
                : 'bg-white border-gray-300'
            } focus:ring-2 focus:ring-green-500 focus:border-transparent`}
            value={formData.visibility}
            onChange={(e) => setFormData({...formData, visibility: e.target.value})}
          >
            <option value="private">Private</option>
            <option value="public">Public</option>
          </select>

          <div className="space-y-2">
            <input
              type="text"
              placeholder="Add tags (press Enter)"
              className={`w-full p-2.5 rounded-lg border ${
                isDarkMode 
                  ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                  : 'bg-white border-gray-300 placeholder-gray-500'
              } focus:ring-2 focus:ring-green-500 focus:border-transparent`}
              value={currentTag}
              onChange={(e) => setCurrentTag(e.target.value)}
              onKeyDown={handleTagAdd}
            />
            <div className="flex flex-wrap gap-2">
              {formData.tags.map((tag, index) => (
                <span 
                  key={index} 
                  className={`px-3 py-1 rounded-full text-sm flex items-center ${
                    isDarkMode
                      ? 'bg-green-900 text-green-100'
                      : 'bg-green-100 text-green-800'
                  }`}
                >
                  {tag}
                  <button 
                    onClick={() => removeTag(tag)}
                    className={`ml-2 ${
                      isDarkMode
                        ? 'text-green-300 hover:text-green-100'
                        : 'text-green-600 hover:text-green-800'
                    }`}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              onClick={onClose}
              className={`px-4 py-2 rounded-lg transition-colors ${
                isDarkMode
                  ? 'bg-gray-700 hover:bg-gray-600 text-white'
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
              }`}
            >
              Cancel
            </button>
            <button
              className={`px-4 py-2 rounded-lg transition-colors ${
                isDarkMode
                  ? 'bg-green-700 hover:bg-green-600 text-white'
                  : 'bg-green-600 hover:bg-green-700 text-white'
              }`}
            >
              Schedule
            </button>
          </div>
        </div>
      </div>
    </ModalBase>
  );
}