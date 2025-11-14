import { format, isSameDay, isToday, parseISO, startOfDay } from 'date-fns';
import { Event } from '../../types';

interface DayViewProps {
  selectedDate: Date;
  events: Event[];
  onEventClick: (eventId: string) => void;
  onDateSelect: (date: Date) => void;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);

export default function DayView({
  selectedDate,
  events,
  onEventClick,
  onDateSelect,
}: DayViewProps) {
  const dayStart = startOfDay(selectedDate);
  const dayEvents = events.filter((event) => {
    const eventDate = parseISO(event.startTime);
    return isSameDay(eventDate, selectedDate);
  });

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
      {/* Header */}
      <div className="border-b border-google-border bg-white sticky top-0 z-10 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-normal text-gray-900">
              {format(selectedDate, 'EEEE, MMMM d, yyyy')}
            </h1>
            {isToday(selectedDate) && (
              <div className="text-sm text-google-gray mt-1">Today</div>
            )}
          </div>
          <div className="text-sm text-google-gray">
            {dayEvents.length} {dayEvents.length === 1 ? 'event' : 'events'}
          </div>
        </div>
      </div>

      {/* Time grid */}
      <div className="flex-1 overflow-y-auto">
        <div className="grid grid-cols-12">
          {/* Time column */}
          <div className="col-span-1 border-r border-google-border">
            {HOURS.map((hour) => (
              <div
                key={hour}
                className="h-16 border-b border-google-border text-xs text-google-gray px-2 pt-1"
              >
                {format(new Date().setHours(hour, 0, 0, 0), 'h a')}
              </div>
            ))}
          </div>

          {/* Day column */}
          <div className="col-span-11 relative">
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
                    className="absolute left-2 right-2 px-3 py-2 rounded shadow-sm cursor-pointer hover:opacity-80 transition-opacity pointer-events-auto"
                    style={{
                      ...position,
                      backgroundColor: `${event.color}20`,
                      color: event.color,
                      borderLeft: `4px solid ${event.color}`,
                    }}
                    title={event.title}
                  >
                    <div className="font-medium text-sm mb-1">{event.title}</div>
                    <div className="text-xs opacity-75">
                      {format(parseISO(event.startTime), 'h:mm a')} -{' '}
                      {format(parseISO(event.endTime), 'h:mm a')}
                    </div>
                    {event.description && (
                      <div className="text-xs opacity-75 mt-1 line-clamp-2">
                        {event.description}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

