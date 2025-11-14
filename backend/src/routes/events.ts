import { Router, Request, Response } from 'express';
import { 
  eventQueries, 
  createEvent, 
  updateEvent, 
  deleteEvent,
  Event 
} from '../database.js';
import { expandRecurringEvents, eventsOverlap } from '../utils/recurrence.js';
import { parseISO, startOfDay, endOfDay, formatISO } from 'date-fns';

const router = Router();

// Get all events or events within a date range
router.get('/', (req: Request, res: Response) => {
  try {
    const { startDate, endDate } = req.query;

    if (startDate && endDate) {
      const start = formatISO(parseISO(startDate as string));
      const end = formatISO(parseISO(endDate as string));
      const events = eventQueries.getByDateRange.all(start, end) as Event[];
      
      // Expand recurring events for the requested range
      const expanded = expandRecurringEvents(
        events,
        parseISO(startDate as string),
        parseISO(endDate as string)
      );
      
      res.json(expanded);
    } else {
      const events = eventQueries.getAll.all() as Event[];
      res.json(events);
    }
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});

// Get a single event by ID
router.get('/:id', (req: Request, res: Response) => {
  try {
    const event = eventQueries.getById.get(req.params.id) as Event | undefined;
    
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }
    
    res.json(event);
  } catch (error) {
    console.error('Error fetching event:', error);
    res.status(500).json({ error: 'Failed to fetch event' });
  }
});

// Create a new event
router.post('/', (req: Request, res: Response) => {
  try {
    const {
      title,
      description = '',
      startTime,
      endTime,
      color = '#1a73e8',
      isRecurring = false,
      recurrencePattern = null,
      recurrenceEndDate = null,
    } = req.body;

    // Validation
    if (!title || !startTime || !endTime) {
      return res.status(400).json({ 
        error: 'Title, startTime, and endTime are required' 
      });
    }

    const start = parseISO(startTime);
    const end = parseISO(endTime);

    if (end <= start) {
      return res.status(400).json({ 
        error: 'End time must be after start time' 
      });
    }

    // Check for overlapping events (only for non-recurring events)
    if (!isRecurring) {
      const dayStart = formatISO(startOfDay(start));
      const dayEnd = formatISO(endOfDay(end));
      const existingEvents = eventQueries.getByDateRange.all(dayStart, dayEnd) as Event[];
      
      const hasOverlap = existingEvents.some(event => {
        if (event.isRecurring) return false; // Skip recurring for now
        return eventsOverlap(event.startTime, event.endTime, startTime, endTime);
      });

      if (hasOverlap) {
        // Return warning but still create the event
        console.warn('Event overlaps with existing event');
      }
    }

    const event = createEvent(
      title,
      description,
      formatISO(start),
      formatISO(end),
      color,
      isRecurring,
      recurrencePattern,
      recurrenceEndDate ? formatISO(parseISO(recurrenceEndDate)) : null
    );

    res.status(201).json(event);
  } catch (error) {
    console.error('Error creating event:', error);
    res.status(500).json({ error: 'Failed to create event' });
  }
});

// Update an event
router.put('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const {
      title,
      description = '',
      startTime,
      endTime,
      color = '#1a73e8',
      isRecurring = false,
      recurrencePattern = null,
      recurrenceEndDate = null,
    } = req.body;

    // Check if event exists
    const existingEvent = eventQueries.getById.get(id) as Event | undefined;
    if (!existingEvent) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Validation
    if (!title || !startTime || !endTime) {
      return res.status(400).json({ 
        error: 'Title, startTime, and endTime are required' 
      });
    }

    const start = parseISO(startTime);
    const end = parseISO(endTime);

    if (end <= start) {
      return res.status(400).json({ 
        error: 'End time must be after start time' 
      });
    }

    // Check for overlapping events (excluding current event)
    if (!isRecurring) {
      const dayStart = formatISO(startOfDay(start));
      const dayEnd = formatISO(endOfDay(end));
      const existingEvents = eventQueries.getByDateRange.all(dayStart, dayEnd) as Event[];
      
      const hasOverlap = existingEvents.some(event => {
        if (event.id === id || event.isRecurring) return false;
        return eventsOverlap(event.startTime, event.endTime, startTime, endTime);
      });

      if (hasOverlap) {
        console.warn('Event overlaps with existing event');
      }
    }

    const event = updateEvent(
      id,
      title,
      description,
      formatISO(start),
      formatISO(end),
      color,
      isRecurring,
      recurrencePattern,
      recurrenceEndDate ? formatISO(parseISO(recurrenceEndDate)) : null
    );

    if (!event) {
      return res.status(500).json({ error: 'Failed to update event' });
    }

    res.json(event);
  } catch (error) {
    console.error('Error updating event:', error);
    res.status(500).json({ error: 'Failed to update event' });
  }
});

// Delete an event
router.delete('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const success = deleteEvent(id);

    if (!success) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.status(204).send();
  } catch (error) {
    console.error('Error deleting event:', error);
    res.status(500).json({ error: 'Failed to delete event' });
  }
});

export default router;

