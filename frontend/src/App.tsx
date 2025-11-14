import { useState } from 'react';
import Calendar from './components/Calendar';
import Sidebar from './components/Sidebar';
import EventModal from './components/EventModal';
import { useEventStore } from './store/eventStore';
import { ViewType } from './types';

function App() {
  const [view, setView] = useState<ViewType>('month');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const { selectedEvent, setSelectedEvent, isModalOpen, setIsModalOpen } = useEventStore();

  const handleCreateEvent = () => {
    setSelectedEvent(null);
    setIsModalOpen(true);
  };

  const handleEventClick = (eventId: string) => {
    const event = useEventStore.getState().events.find(e => e.id === eventId);
    if (event) {
      setSelectedEvent(event);
      setIsModalOpen(true);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-white">
      <Sidebar 
        view={view} 
        onViewChange={setView}
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
        onCreateEvent={handleCreateEvent}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Calendar
          view={view}
          selectedDate={selectedDate}
          onDateChange={setSelectedDate}
          onEventClick={handleEventClick}
        />
      </div>
      {isModalOpen && (
        <EventModal
          event={selectedEvent}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedEvent(null);
          }}
        />
      )}
    </div>
  );
}

export default App;

