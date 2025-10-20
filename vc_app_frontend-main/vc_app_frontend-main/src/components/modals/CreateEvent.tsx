import React, { useState, forwardRef } from 'react';
import { X, Calendar as CalendarIcon, Clock, Users, FileText } from 'lucide-react';
import { CalendarEvent } from '../../types';

interface CreateEventProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (event: CalendarEvent) => void;
}

const CreateEvent = forwardRef<HTMLDivElement, CreateEventProps>(
  function CreateEvent({ isOpen, onClose, onSubmit }, ref) {
    const [eventData, setEventData] = useState<Partial<CalendarEvent>>({
      privacy: 'public',
      date: new Date(),
      attendees: []
    });

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (eventData.title && eventData.date && eventData.type) {
        onSubmit({
          ...eventData as CalendarEvent,
          id: Date.now().toString()
        });
        onClose();
      }
    };

    if (!isOpen) return null;

    return (
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
        onClick={onClose}
      >
        <div 
          ref={ref} 
          className="bg-white rounded-lg w-full max-w-md p-6"
          onClick={e => e.stopPropagation()}
        >
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Create New Event</h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Event Title
              </label>
              <input
                type="text"
                required
                className="w-full p-2 border rounded-md"
                value={eventData.title || ''}
                onChange={e => setEventData({...eventData, title: e.target.value})}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Event Type
              </label>
              <select
                required
                className="w-full p-2 border rounded-md"
                value={eventData.type || ''}
                onChange={e => setEventData({...eventData, type: e.target.value})}
              >
                <option value="">Select type...</option>
                <option value="Founder Call">Founder Call</option>
                <option value="Deal Close">Deal Close</option>
                <option value="Team Meeting">Team Meeting</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date
              </label>
              <input
                type="date"
                required
                className="w-full p-2 border rounded-md"
                value={eventData.date ? new Date(eventData.date).toISOString().split('T')[0] : ''}
                onChange={e => setEventData({...eventData, date: new Date(e.target.value)})}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                className="w-full p-2 border rounded-md"
                rows={3}
                value={eventData.description || ''}
                onChange={e => setEventData({...eventData, description: e.target.value})}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Attendees (comma separated)
              </label>
              <input
                type="text"
                className="w-full p-2 border rounded-md"
                value={eventData.attendees?.join(', ') || ''}
                onChange={e => setEventData({
                  ...eventData, 
                  attendees: e.target.value.split(',').map(s => s.trim())
                })}
              />
            </div>

            <div className="flex justify-end gap-2 mt-6">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600"
              >
                Create Event
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }
);

CreateEvent.displayName = 'CreateEvent';

export default CreateEvent;
