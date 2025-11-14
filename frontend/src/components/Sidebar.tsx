import { Calendar as CalendarIcon, Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import { ViewType } from '../types';
import { format, startOfToday, addDays, subDays } from 'date-fns';

interface SidebarProps {
  view: ViewType;
  onViewChange: (view: ViewType) => void;
  selectedDate: Date;
  onDateChange: (date: Date) => void;
  onCreateEvent: () => void;
}

export default function Sidebar({
  view,
  onViewChange,
  selectedDate,
  onDateChange,
  onCreateEvent,
}: SidebarProps) {
  const today = startOfToday();

  const handleToday = () => {
    onDateChange(today);
  };

  const handlePrevious = () => {
    if (view === 'month') {
      onDateChange(addDays(selectedDate, -30));
    } else if (view === 'week') {
      onDateChange(subDays(selectedDate, 7));
    } else {
      onDateChange(subDays(selectedDate, 1));
    }
  };

  const handleNext = () => {
    if (view === 'month') {
      onDateChange(addDays(selectedDate, 30));
    } else if (view === 'week') {
      onDateChange(addDays(selectedDate, 7));
    } else {
      onDateChange(addDays(selectedDate, 1));
    }
  };

  return (
    <div className="w-64 bg-white border-r border-google-border flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-google-border">
        <button
          onClick={onCreateEvent}
          className="w-full bg-google-blue hover:bg-google-blue-hover text-white rounded-full py-2.5 px-4 font-medium shadow-sm transition-all duration-200 flex items-center justify-center gap-2"
        >
          <Plus size={20} />
          Create
        </button>
      </div>

      {/* Navigation */}
      <div className="p-4 border-b border-google-border">
        <div className="flex items-center gap-2 mb-4">
          <button
            onClick={handlePrevious}
            className="p-1.5 hover:bg-google-light-gray rounded-full transition-colors"
            aria-label="Previous"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={handleToday}
            className="flex-1 px-4 py-2 text-sm font-medium text-google-gray hover:bg-google-light-gray rounded transition-colors"
          >
            Today
          </button>
          <button
            onClick={handleNext}
            className="p-1.5 hover:bg-google-light-gray rounded-full transition-colors"
            aria-label="Next"
          >
            <ChevronRight size={20} />
          </button>
        </div>

        <div className="text-2xl font-normal text-gray-900">
          {format(selectedDate, 'MMMM yyyy')}
        </div>
      </div>

      {/* View Selector */}
      <div className="p-2">
        <div className="space-y-1">
          {(['month', 'week', 'day'] as ViewType[]).map((v) => (
            <button
              key={v}
              onClick={() => onViewChange(v)}
              className={`w-full text-left px-4 py-2.5 rounded-md text-sm font-medium transition-colors ${
                view === v
                  ? 'bg-google-light-gray text-google-blue'
                  : 'text-google-gray hover:bg-google-light-gray'
              }`}
            >
              {v.charAt(0).toUpperCase() + v.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Calendar Mini View */}
      <div className="p-4 border-t border-google-border mt-auto">
        <div className="flex items-center gap-2 mb-3">
          <CalendarIcon size={18} className="text-google-gray" />
          <span className="text-sm font-medium text-google-gray">Mini Calendar</span>
        </div>
        <div className="text-xs text-google-gray">
          {format(selectedDate, 'EEEE, MMMM d, yyyy')}
        </div>
      </div>
    </div>
  );
}

