import { create } from 'zustand';
import { Event } from '../types';
import axios from 'axios';

interface EventStore {
  events: Event[];
  selectedEvent: Event | null;
  isModalOpen: boolean;
  isLoading: boolean;
  setEvents: (events: Event[]) => void;
  setSelectedEvent: (event: Event | null) => void;
  setIsModalOpen: (open: boolean) => void;
  fetchEvents: (startDate?: Date, endDate?: Date) => Promise<void>;
  createEvent: (event: Omit<Event, 'id'>) => Promise<void>;
  updateEvent: (id: string, event: Partial<Event>) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
}

const API_BASE = '/api/events';

export const useEventStore = create<EventStore>((set, get) => ({
  events: [],
  selectedEvent: null,
  isModalOpen: false,
  isLoading: false,

  setEvents: (events) => set({ events }),

  setSelectedEvent: (event) => set({ selectedEvent: event }),

  setIsModalOpen: (open) => set({ isModalOpen: open }),

  fetchEvents: async (startDate, endDate) => {
    set({ isLoading: true });
    try {
      const params: { startDate?: string; endDate?: string } = {};
      if (startDate && endDate) {
        params.startDate = startDate.toISOString();
        params.endDate = endDate.toISOString();
      }
      const response = await axios.get(API_BASE, { params });
      set({ events: response.data, isLoading: false });
    } catch (error) {
      console.error('Error fetching events:', error);
      set({ isLoading: false });
    }
  },

  createEvent: async (eventData) => {
    try {
      const response = await axios.post(API_BASE, eventData);
      set((state) => ({
        events: [...state.events, response.data],
      }));
    } catch (error) {
      console.error('Error creating event:', error);
      throw error;
    }
  },

  updateEvent: async (id, eventData) => {
    try {
      const response = await axios.put(`${API_BASE}/${id}`, eventData);
      set((state) => ({
        events: state.events.map((e) => (e.id === id ? response.data : e)),
      }));
    } catch (error) {
      console.error('Error updating event:', error);
      throw error;
    }
  },

  deleteEvent: async (id) => {
    try {
      await axios.delete(`${API_BASE}/${id}`);
      set((state) => ({
        events: state.events.filter((e) => e.id !== id && !e.id.startsWith(`${id}-`)),
      }));
    } catch (error) {
      console.error('Error deleting event:', error);
      throw error;
    }
  },
}));

