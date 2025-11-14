import { useEffect } from 'react';
import { ViewType, Event } from '../types';
import { useEventStore } from '../store/eventStore';
import MonthView from './views/MonthView';
import WeekView from './views/WeekView';
import DayView from './views/DayView';
import { startOfMonth, endOfMonth, startOfWeek, endOfWeek, startOfDay, endOfDay } from 'date-fns';

interface CalendarProps {
  view: ViewType;
  selectedDate: Date;
  onDateChange: (date: Date) => void;
  onEventClick: (eventId: string) => void;
}

export default function Calendar({
  view,
  selectedDate,
  onDateChange,
  onEventClick,
}: CalendarProps) {
  const { fetchEvents, events, isLoading } = useEventStore();

  useEffect(() => {
    let startDate: Date;
    let endDate: Date;

    switch (view) {
      case 'month':
        startDate = startOfMonth(selectedDate);
        endDate = endOfMonth(selectedDate);
        break;
      case 'week':
        startDate = startOfWeek(selectedDate, { weekStartsOn: 0 });
        endDate = endOfWeek(selectedDate, { weekStartsOn: 0 });
        break;
      case 'day':
        startDate = startOfDay(selectedDate);
        endDate = endOfDay(selectedDate);
        break;
    }

    // Fetch events for the visible range
    fetchEvents(startDate, endDate);
  }, [view, selectedDate, fetchEvents]);

  const renderView = () => {
    switch (view) {
      case 'month':
        return (
          <MonthView
            selectedDate={selectedDate}
            events={events}
            onEventClick={onEventClick}
            onDateSelect={onDateChange}
          />
        );
      case 'week':
        return (
          <WeekView
            selectedDate={selectedDate}
            events={events}
            onEventClick={onEventClick}
            onDateSelect={onDateChange}
          />
        );
      case 'day':
        return (
          <DayView
            selectedDate={selectedDate}
            events={events}
            onEventClick={onEventClick}
            onDateSelect={onDateChange}
          />
        );
    }
  };

  return (
    <div className="flex-1 overflow-hidden bg-white">
      {isLoading ? (
        <div className="flex items-center justify-center h-full">
          <div className="text-google-gray">Loading...</div>
        </div>
      ) : (
        renderView()
      )}
    </div>
  );
}

