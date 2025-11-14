import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, isSameDay, startOfWeek, endOfWeek, parseISO } from 'date-fns';
import { Event } from '../../types';

interface MonthViewProps {
  selectedDate: Date;
  events: Event[];
  onEventClick: (eventId: string) => void;
  onDateSelect: (date: Date) => void;
}

export default function MonthView({
  selectedDate,
  events,
  onEventClick,
  onDateSelect,
}: MonthViewProps) {
  const monthStart = startOfMonth(selectedDate);
  const monthEnd = endOfMonth(selectedDate);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const getEventsForDay = (day: Date) => {
    return events.filter((event) => {
      const eventDate = parseISO(event.startTime);
      return isSameDay(eventDate, day);
    });
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header with week days */}
      <div className="grid grid-cols-7 border-b border-google-border bg-white sticky top-0 z-10">
        {weekDays.map((day) => (
          <div
            key={day}
            className="p-2 text-xs font-medium text-google-gray text-center border-r border-google-border last:border-r-0"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="flex-1 grid grid-cols-7 overflow-y-auto">
        {days.map((day, idx) => {
          const dayEvents = getEventsForDay(day);
          const isCurrentMonth = isSameMonth(day, selectedDate);
          const isCurrentDay = isToday(day);

          return (
            <div
              key={day.toISOString()}
              className={`min-h-[100px] border-r border-b border-google-border p-1 ${
                !isCurrentMonth ? 'bg-google-light-gray' : 'bg-white'
              } hover:bg-blue-50 transition-colors cursor-pointer`}
              onClick={() => onDateSelect(day)}
            >
              <div
                className={`text-sm mb-1 ${
                  isCurrentDay
                    ? 'w-7 h-7 bg-google-blue text-white rounded-full flex items-center justify-center font-medium'
                    : isCurrentMonth
                    ? 'text-gray-900'
                    : 'text-google-gray'
                }`}
              >
                {format(day, 'd')}
              </div>
              <div className="space-y-0.5">
                {dayEvents.slice(0, 3).map((event) => (
                  <div
                    key={event.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      onEventClick(event.id);
                    }}
                    className="text-xs px-1.5 py-0.5 rounded truncate cursor-pointer hover:opacity-80 transition-opacity"
                    style={{
                      backgroundColor: `${event.color}20`,
                      color: event.color,
                      borderLeft: `3px solid ${event.color}`,
                    }}
                    title={event.title}
                  >
                    {format(parseISO(event.startTime), 'h:mm a')} {event.title}
                  </div>
                ))}
                {dayEvents.length > 3 && (
                  <div className="text-xs text-google-gray px-1.5">
                    +{dayEvents.length - 3} more
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

