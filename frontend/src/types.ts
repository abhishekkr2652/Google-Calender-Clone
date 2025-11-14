export type ViewType = 'month' | 'week' | 'day';

export interface Event {
  id: string;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  color: string;
  isRecurring?: boolean;
  recurrencePattern?: string | null;
  recurrenceEndDate?: string | null;
  originalEventId?: string;
}

export interface EventFormData {
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  color: string;
  isRecurring: boolean;
  recurrencePattern: string | null;
  recurrenceEndDate: string | null;
}

