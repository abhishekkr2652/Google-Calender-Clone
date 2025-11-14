import { format, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay, isToday, parseISO } from 'date-fns';
import { Event } from '../../types';

interface WeekViewProps {
  selectedDate: Date;
  events: Event[];
  onEventClick: (eventId: string) => void;
  onDateSelect: (date: Date) => void;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);

export default function WeekView({
  selectedDate,
  events,
  onEventClick,
  onDateSelect,
}: WeekViewProps) {
  const weekStart = startOfWeek(selectedDate, { weekStartsOn: 0 });
  const weekEnd = endOfWeek(selectedDate, { weekStartsOn: 0 });
  const days = eachDayOfInterval({ start: weekStart, end: weekEnd });

  const getEventsForDay = (day: Date) => {
    return events.filter((event) => {
      const eventDate = parseISO(event.startTime);
      return isSameDay(eventDate, day);
    });
  };

  const getEventPosition = (event: Event) => {
    const start = parseISO(event.startTime);
    const end = parseISO(event.endTime);
    const startMinutes = start.getHours() * 60 + start.getMinutes();
    const endMinutes = end.getHours() * 60 + end.getMinutes();
    const duration = endMinutes - startMinutes;
    
    return {
      top: `${(startMinutes / 60) * 60}px`,
      height: `${Math.max((duration / 60) * 60, 20)}px`,
    };
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header with dates */}
      <div className="grid grid-cols-8 border-b border-google-border bg-white sticky top-0 z-10">
        <div className="p-2 border-r border-google-border"></div>
        {days.map((day) => {
          const isCurrentDay = isToday(day);
          const dayEvents = getEventsForDay(day);
          
          return (
            <div
              key={day.toISOString()}
              className="p-2 border-r border-google-border last:border-r-0 text-center cursor-pointer hover:bg-google-light-gray transition-colors"
              onClick={() => onDateSelect(day)}
            >
              <div className="text-xs text-google-gray mb-1">
                {format(day, 'EEE')}
              </div>
              <div
                className={`text-lg font-normal ${
                  isCurrentDay
                    ? 'w-10 h-10 bg-google-blue text-white rounded-full flex items-center justify-center mx-auto'
                    : 'text-gray-900'
                }`}
              >
                {format(day, 'd')}
              </div>
              <div className="text-xs text-google-gray mt-1">
                {dayEvents.length} {dayEvents.length === 1 ? 'event' : 'events'}
              </div>
            </div>
          );
        })}
      </div>

      {/* Time grid */}
      <div className="flex-1 overflow-y-auto">
        <div className="grid grid-cols-8">
          {/* Time column */}
          <div className="border-r border-google-border">
            {HOURS.map((hour) => (
              <div
                key={hour}
                className="h-16 border-b border-google-border text-xs text-google-gray px-2 pt-1"
              >
                {format(new Date().setHours(hour, 0, 0, 0), 'h a')}
              </div>
            ))}
          </div>

          {/* Day columns */}
          {days.map((day) => {
            const dayEvents = getEventsForDay(day);
            
            return (
              <div
                key={day.toISOString()}
                className="border-r border-google-border last:border-r-0 relative"
              >
                {/* Hour lines */}
                {HOURS.map((hour) => (
                  <div
                    key={hour}
                    className="h-16 border-b border-google-border"
                  />
                ))}

                {/* Events */}
                <div className="absolute inset-0 pointer-events-none">
                  {dayEvents.map((event) => {
                    const position = getEventPosition(event);
                    return (
                      <div
                        key={event.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          onEventClick(event.id);
                        }}
                        className="absolute left-1 right-1 px-2 py-1 text-xs rounded cursor-pointer hover:opacity-80 transition-opacity pointer-events-auto overflow-hidden"
                        style={{
                          ...position,
                          backgroundColor: `${event.color}20`,
                          color: event.color,
                          borderLeft: `3px solid ${event.color}`,
                        }}
                        title={event.title}
                      >
                        <div className="font-medium truncate">{event.title}</div>
                        <div className="text-xs opacity-75">
                          {format(parseISO(event.startTime), 'h:mm a')} -{' '}
                          {format(parseISO(event.endTime), 'h:mm a')}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

