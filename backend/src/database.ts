import Database from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';

export interface Event {
  id: string;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  color: string;
  isRecurring: number; // 0 or 1 (SQLite boolean)
  recurrencePattern: string | null; // 'daily', 'weekly', 'monthly', 'yearly'
  recurrenceEndDate: string | null;
  createdAt: string;
  updatedAt: string;
}

const db = new Database('database.sqlite');

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Create events table
db.exec(`
  CREATE TABLE IF NOT EXISTS events (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    startTime TEXT NOT NULL,
    endTime TEXT NOT NULL,
    color TEXT DEFAULT '#1a73e8',
    isRecurring INTEGER DEFAULT 0,
    recurrencePattern TEXT,
    recurrenceEndDate TEXT,
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL
  )
`);

// Create indexes for better query performance
db.exec(`
  CREATE INDEX IF NOT EXISTS idx_startTime ON events(startTime);
  CREATE INDEX IF NOT EXISTS idx_endTime ON events(endTime);
`);

export const eventQueries = {
  getAll: db.prepare<[]>(`
    SELECT * FROM events 
    ORDER BY startTime ASC
  `),

  getByDateRange: db.prepare<[string, string]>(`
    SELECT * FROM events 
    WHERE startTime >= ? AND startTime < ?
    ORDER BY startTime ASC
  `),

  getById: db.prepare<[string]>(`
    SELECT * FROM events WHERE id = ?
  `),

  create: db.prepare<[string, string, string, string, string, string, number, string | null, string | null, string, string]>(`
    INSERT INTO events (id, title, description, startTime, endTime, color, isRecurring, recurrencePattern, recurrenceEndDate, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `),

  update: db.prepare<[string, string, string, string, string, number, string | null, string | null, string, string]>(`
    UPDATE events 
    SET title = ?, description = ?, startTime = ?, endTime = ?, color = ?, isRecurring = ?, recurrencePattern = ?, recurrenceEndDate = ?, updatedAt = ?
    WHERE id = ?
  `),

  delete: db.prepare<[string]>(`
    DELETE FROM events WHERE id = ?
  `),
};

export const createEvent = (
  title: string,
  description: string,
  startTime: string,
  endTime: string,
  color: string = '#1a73e8',
  isRecurring: boolean = false,
  recurrencePattern: string | null = null,
  recurrenceEndDate: string | null = null
): Event => {
  const id = uuidv4();
  const now = new Date().toISOString();
  
  eventQueries.create.run(
    id,
    title,
    description,
    startTime,
    endTime,
    color,
    isRecurring ? 1 : 0,
    recurrencePattern,
    recurrenceEndDate,
    now,
    now
  );

  return eventQueries.getById.get(id) as Event;
};

export const updateEvent = (
  id: string,
  title: string,
  description: string,
  startTime: string,
  endTime: string,
  color: string,
  isRecurring: boolean,
  recurrencePattern: string | null,
  recurrenceEndDate: string | null
): Event | null => {
  const now = new Date().toISOString();
  
  eventQueries.update.run(
    title,
    description,
    startTime,
    endTime,
    color,
    isRecurring ? 1 : 0,
    recurrencePattern,
    recurrenceEndDate,
    now,
    id
  );

  return eventQueries.getById.get(id) as Event | null;
};

export const deleteEvent = (id: string): boolean => {
  const result = eventQueries.delete.run(id);
  return (result.changes as number) > 0;
};

export default db;

