import { useState, useEffect } from 'react';
import { X, Trash2, Save } from 'lucide-react';
import { Event, EventFormData } from '../types';
import { useEventStore } from '../store/eventStore';
import { format, parseISO } from 'date-fns';

interface EventModalProps {
  event: Event | null;
  onClose: () => void;
}

const EVENT_COLORS = [
  { value: '#1a73e8', label: 'Blue' },
  { value: '#ea4335', label: 'Red' },
  { value: '#fbbc04', label: 'Yellow' },
  { value: '#34a853', label: 'Green' },
  { value: '#9aa0a6', label: 'Gray' },
  { value: '#f28b82', label: 'Pink' },
  { value: '#fdd663', label: 'Orange' },
  { value: '#aecbfa', label: 'Light Blue' },
];

const RECURRENCE_OPTIONS = [
  { value: null, label: 'Does not repeat' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
];

export default function EventModal({ event, onClose }: EventModalProps) {
  const { createEvent, updateEvent, deleteEvent } = useEventStore();
  const [formData, setFormData] = useState<EventFormData>({
    title: '',
    description: '',
    startTime: '',
    endTime: '',
    color: '#1a73e8',
    isRecurring: false,
    recurrencePattern: null,
    recurrenceEndDate: null,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (event) {
      const start = parseISO(event.startTime);
      const end = parseISO(event.endTime);
      
      setFormData({
        title: event.title,
        description: event.description,
        startTime: format(start, "yyyy-MM-dd'T'HH:mm"),
        endTime: format(end, "yyyy-MM-dd'T'HH:mm"),
        color: event.color,
        isRecurring: event.isRecurring || false,
        recurrencePattern: event.recurrencePattern || null,
        recurrenceEndDate: event.recurrenceEndDate 
          ? format(parseISO(event.recurrenceEndDate), "yyyy-MM-dd'T'HH:mm")
          : null,
      });
    } else {
      // New event - default to current time
      const now = new Date();
      const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);
      
      setFormData({
        title: '',
        description: '',
        startTime: format(now, "yyyy-MM-dd'T'HH:mm"),
        endTime: format(oneHourLater, "yyyy-MM-dd'T'HH:mm"),
        color: '#1a73e8',
        isRecurring: false,
        recurrencePattern: null,
        recurrenceEndDate: null,
      });
    }
  }, [event]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const eventData = {
        ...formData,
        startTime: new Date(formData.startTime).toISOString(),
        endTime: new Date(formData.endTime).toISOString(),
        recurrenceEndDate: formData.recurrenceEndDate
          ? new Date(formData.recurrenceEndDate).toISOString()
          : null,
      };

      if (event && !event.originalEventId) {
        await updateEvent(event.id, eventData);
      } else {
        await createEvent(eventData);
      }
      
      onClose();
    } catch (error) {
      console.error('Error saving event:', error);
      alert('Failed to save event. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!event || event.originalEventId) return; // Can't delete recurring event instances
    
    if (window.confirm('Are you sure you want to delete this event?')) {
      try {
        await deleteEvent(event.id);
        onClose();
      } catch (error) {
        console.error('Error deleting event:', error);
        alert('Failed to delete event. Please try again.');
      }
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-google-border">
          <h2 className="text-xl font-normal text-gray-900">
            {event ? 'Edit Event' : 'Create Event'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-google-light-gray rounded-full transition-colors"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Title */}
          <div>
            <input
              type="text"
              placeholder="Add title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full text-2xl font-normal border-none outline-none focus:ring-0 p-0"
              required
            />
          </div>

          {/* Date and Time */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-google-gray mb-1">
                Start
              </label>
              <input
                type="datetime-local"
                value={formData.startTime}
                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                className="w-full px-3 py-2 border border-google-border rounded focus:outline-none focus:ring-2 focus:ring-google-blue"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-google-gray mb-1">
                End
              </label>
              <input
                type="datetime-local"
                value={formData.endTime}
                onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                className="w-full px-3 py-2 border border-google-border rounded focus:outline-none focus:ring-2 focus:ring-google-blue"
                required
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <textarea
              placeholder="Add description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
              className="w-full px-3 py-2 border border-google-border rounded focus:outline-none focus:ring-2 focus:ring-google-blue resize-none"
            />
          </div>

          {/* Color */}
          <div>
            <label className="block text-sm font-medium text-google-gray mb-2">
              Color
            </label>
            <div className="flex gap-2">
              {EVENT_COLORS.map((color) => (
                <button
                  key={color.value}
                  type="button"
                  onClick={() => setFormData({ ...formData, color: color.value })}
                  className={`w-8 h-8 rounded-full border-2 transition-all ${
                    formData.color === color.value
                      ? 'border-gray-900 scale-110'
                      : 'border-transparent hover:scale-105'
                  }`}
                  style={{ backgroundColor: color.value }}
                  aria-label={color.label}
                />
              ))}
            </div>
          </div>

          {/* Recurrence */}
          <div>
            <label className="flex items-center gap-2 mb-2">
              <input
                type="checkbox"
                checked={formData.isRecurring}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    isRecurring: e.target.checked,
                    recurrencePattern: e.target.checked ? 'weekly' : null,
                  })
                }
                className="w-4 h-4"
              />
              <span className="text-sm font-medium text-google-gray">
                Repeat event
              </span>
            </label>
            {formData.isRecurring && (
              <div className="ml-6 space-y-3">
                <select
                  value={formData.recurrencePattern || ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      recurrencePattern: e.target.value || null,
                    })
                  }
                  className="w-full px-3 py-2 border border-google-border rounded focus:outline-none focus:ring-2 focus:ring-google-blue"
                >
                  {RECURRENCE_OPTIONS.map((option) => (
                    <option key={option.value || 'none'} value={option.value || ''}>
                      {option.label}
                    </option>
                  ))}
                </select>
                {formData.recurrencePattern && (
                  <div>
                    <label className="block text-sm font-medium text-google-gray mb-1">
                      End date (optional)
                    </label>
                    <input
                      type="datetime-local"
                      value={formData.recurrenceEndDate || ''}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          recurrenceEndDate: e.target.value || null,
                        })
                      }
                      className="w-full px-3 py-2 border border-google-border rounded focus:outline-none focus:ring-2 focus:ring-google-blue"
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-google-border">
            {event && !event.originalEventId && (
              <button
                type="button"
                onClick={handleDelete}
                className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded transition-colors"
              >
                <Trash2 size={18} />
                Delete
              </button>
            )}
            <div className="ml-auto flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-google-gray hover:bg-google-light-gray rounded transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-2 px-4 py-2 bg-google-blue hover:bg-google-blue-hover text-white rounded transition-colors disabled:opacity-50"
              >
                <Save size={18} />
                {isSubmitting ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

