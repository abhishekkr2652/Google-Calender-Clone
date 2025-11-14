import { Event } from '../database.js';
import { addDays, addWeeks, addMonths, addYears, isBefore, parseISO, formatISO } from 'date-fns';

export interface ExpandedEvent {
  id: string;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  color: string;
  originalEventId: string;
}

/**
 * Expands recurring events into individual event instances for a given date range
 */
export function expandRecurringEvents(
  events: Event[],
  startDate: Date,
  endDate: Date
): ExpandedEvent[] {
  const expanded: ExpandedEvent[] = [];

  for (const event of events) {
    if (!event.isRecurring || !event.recurrencePattern) {
      // Non-recurring event - add as is if within range
      const eventStart = parseISO(event.startTime);
      if (eventStart >= startDate && eventStart < endDate) {
        expanded.push({
          id: event.id,
          title: event.title,
          description: event.description,
          startTime: event.startTime,
          endTime: event.endTime,
          color: event.color,
          originalEventId: event.id,
        });
      }
      continue;
    }

    // Handle recurring events
    const originalStart = parseISO(event.startTime);
    const originalEnd = parseISO(event.endTime);
    const duration = originalEnd.getTime() - originalStart.getTime();
    const recurrenceEnd = event.recurrenceEndDate 
      ? parseISO(event.recurrenceEndDate)
      : addYears(endDate, 1); // Default to 1 year ahead if no end date

    let currentDate = originalStart;

    // Generate occurrences
    while (isBefore(currentDate, recurrenceEnd) && isBefore(currentDate, endDate)) {
      if (currentDate >= startDate) {
        const occurrenceEnd = new Date(currentDate.getTime() + duration);
        
        expanded.push({
          id: `${event.id}-${formatISO(currentDate, { representation: 'date' })}`,
          title: event.title,
          description: event.description,
          startTime: formatISO(currentDate),
          endTime: formatISO(occurrenceEnd),
          color: event.color,
          originalEventId: event.id,
        });
      }

      // Move to next occurrence based on pattern
      switch (event.recurrencePattern) {
        case 'daily':
          currentDate = addDays(currentDate, 1);
          break;
        case 'weekly':
          currentDate = addWeeks(currentDate, 1);
          break;
        case 'monthly':
          currentDate = addMonths(currentDate, 1);
          break;
        case 'yearly':
          currentDate = addYears(currentDate, 1);
          break;
        default:
          break;
      }
    }
  }

  return expanded.sort((a, b) => 
    parseISO(a.startTime).getTime() - parseISO(b.startTime).getTime()
  );
}

/**
 * Checks if two time ranges overlap
 */
export function eventsOverlap(
  start1: string,
  end1: string,
  start2: string,
  end2: string
): boolean {
  const s1 = parseISO(start1).getTime();
  const e1 = parseISO(end1).getTime();
  const s2 = parseISO(start2).getTime();
  const e2 = parseISO(end2).getTime();

  return s1 < e2 && s2 < e1;
}

