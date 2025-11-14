# Google Calendar Clone

A high-fidelity full-stack clone of Google Calendar built with React, TypeScript, Node.js, and SQLite. This application replicates the core functionality of Google Calendar with smooth animations, interactive UI, and comprehensive event management features.

## 🚀 Features

### Core Functionality
- **Multiple View Modes**: Monthly, Weekly, and Daily calendar views
- **Event Management**: Create, edit, and delete events with full CRUD operations
- **Recurring Events**: Support for daily, weekly, monthly, and yearly recurring events
- **Event Colors**: Customizable event colors for better organization
- **Time Conflict Detection**: Backend validation for overlapping events
- **Responsive Design**: Modern, Google Calendar-like UI with smooth transitions

### User Experience
- **Smooth Animations**: Fade-in, slide-in, and scale animations for modals and interactions
- **Interactive Modals**: Beautiful event creation/editing modal with form validation
- **Real-time Updates**: Events update instantly across all views
- **Intuitive Navigation**: Easy date navigation with Today button and prev/next controls
- **Visual Feedback**: Hover effects, transitions, and visual indicators throughout

## 📋 Prerequisites

- **Node.js** (v18 or higher)
- **npm** (v9 or higher)

## 🛠️ Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd calender
```

### 2. Install Dependencies

Install dependencies for both frontend and backend:

```bash
npm run install:all
```

Or install them separately:

```bash
# Install root dependencies
npm install

# Install frontend dependencies
cd frontend
npm install

# Install backend dependencies
cd ../backend
npm install
```

### 3. Run the Application

#### Option 1: Run Both Servers Together (Recommended)

From the root directory:

```bash
npm run dev
```

This will start:
- Backend server on `http://localhost:5000`
- Frontend development server on `http://localhost:3000`

#### Option 2: Run Servers Separately

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### 4. Access the Application

Open your browser and navigate to:
```
http://localhost:3000
```

## 🏗️ Architecture

### Technology Stack

#### Frontend
- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling framework
- **Zustand** - State management
- **Axios** - HTTP client
- **date-fns** - Date manipulation
- **Lucide React** - Icon library

#### Backend
- **Node.js** - Runtime environment
- **Express** - Web framework
- **TypeScript** - Type safety
- **SQLite (better-sqlite3)** - Database
- **date-fns** - Date manipulation
- **UUID** - Unique ID generation

### Project Structure

```
calender/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── views/
│   │   │   │   ├── MonthView.tsx
│   │   │   │   ├── WeekView.tsx
│   │   │   │   └── DayView.tsx
│   │   │   ├── Calendar.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── EventModal.tsx
│   │   ├── store/
│   │   │   └── eventStore.ts
│   │   ├── types.ts
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   └── vite.config.ts
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   │   └── events.ts
│   │   ├── utils/
│   │   │   └── recurrence.ts
│   │   ├── database.ts
│   │   └── index.ts
│   ├── package.json
│   └── tsconfig.json
└── README.md
```

### Data Flow

1. **User Interaction** → React components trigger actions
2. **State Management** → Zustand store manages application state
3. **API Calls** → Axios sends HTTP requests to backend
4. **Backend Processing** → Express routes handle requests
5. **Database Operations** → SQLite stores/retrieves data
6. **Response** → Data flows back to frontend and updates UI

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Endpoints

#### Get Events
```http
GET /api/events
GET /api/events?startDate=2024-01-01T00:00:00Z&endDate=2024-01-31T23:59:59Z
```

**Response:**
```json
[
  {
    "id": "uuid",
    "title": "Meeting",
    "description": "Team meeting",
    "startTime": "2024-01-15T10:00:00Z",
    "endTime": "2024-01-15T11:00:00Z",
    "color": "#1a73e8",
    "isRecurring": false,
    "recurrencePattern": null,
    "recurrenceEndDate": null
  }
]
```

#### Get Single Event
```http
GET /api/events/:id
```

#### Create Event
```http
POST /api/events
Content-Type: application/json

{
  "title": "Meeting",
  "description": "Team meeting",
  "startTime": "2024-01-15T10:00:00Z",
  "endTime": "2024-01-15T11:00:00Z",
  "color": "#1a73e8",
  "isRecurring": true,
  "recurrencePattern": "weekly",
  "recurrenceEndDate": "2024-12-31T23:59:59Z"
}
```

#### Update Event
```http
PUT /api/events/:id
Content-Type: application/json

{
  "title": "Updated Meeting",
  "description": "Updated description",
  "startTime": "2024-01-15T10:00:00Z",
  "endTime": "2024-01-15T11:00:00Z",
  "color": "#ea4335",
  "isRecurring": false,
  "recurrencePattern": null,
  "recurrenceEndDate": null
}
```

#### Delete Event
```http
DELETE /api/events/:id
```

## 🧠 Business Logic & Edge Cases

### Recurring Events

The application handles recurring events through a sophisticated expansion system:

1. **Storage**: Recurring events are stored once with a recurrence pattern
2. **Expansion**: When fetching events for a date range, recurring events are expanded into individual instances
3. **Patterns Supported**:
   - Daily: Repeats every day
   - Weekly: Repeats every week on the same day
   - Monthly: Repeats every month on the same date
   - Yearly: Repeats every year on the same date
4. **End Date**: Recurring events can have an optional end date

**Implementation Details:**
- Recurring events are expanded on-the-fly when fetching events for a date range
- Each expanded instance gets a unique ID: `{originalId}-{date}`
- Original recurring events cannot be edited through expanded instances
- Deleting a recurring event removes all future occurrences

### Time Conflict Detection

The backend validates event overlaps:

1. **Validation**: When creating/updating events, the system checks for overlapping time slots
2. **Non-Blocking**: Overlaps are logged as warnings but don't prevent event creation (similar to Google Calendar)
3. **Scope**: Only checks non-recurring events for conflicts (recurring events are handled separately)

### Date Boundary Handling

- **Month View**: Shows full weeks that include the month (may show days from previous/next month)
- **Week View**: Shows complete 7-day weeks (Sunday to Saturday)
- **Day View**: Shows 24-hour timeline with hour markers
- **Timezone**: All dates are stored in ISO 8601 format (UTC)

### Event Color Management

- 8 predefined colors matching Google Calendar's palette
- Colors are stored as hex codes
- Events display with colored borders and backgrounds
- Color selection is available in the event modal

## 🎨 Animations & Interactions

### Animation Implementation

Animations are implemented using Tailwind CSS custom animations:

1. **Modal Animations**:
   - `fade-in`: Background overlay fades in (0.2s)
   - `scale-in`: Modal scales in with opacity transition (0.2s)

2. **Hover Effects**:
   - Buttons: Background color transitions
   - Calendar cells: Background color changes on hover
   - Event items: Opacity changes on hover

3. **Transitions**:
   - All interactive elements have smooth color transitions
   - View changes are instant but smooth
   - Event updates reflect immediately across all views

### Interaction Patterns

1. **Event Creation**:
   - Click "Create" button → Modal opens with smooth animation
   - Fill form → Submit → Event appears in calendar immediately

2. **Event Editing**:
   - Click event → Modal opens with pre-filled data
   - Make changes → Save → Updates reflect across all views

3. **View Navigation**:
   - Click view buttons (Month/Week/Day) → Instant view switch
   - Use prev/next buttons → Smooth date transitions
   - Click "Today" → Jumps to current date

4. **Date Selection**:
   - Click any date in calendar → Updates selected date
   - Events for that date are highlighted

## 🚧 Future Enhancements

### Planned Features

1. **User Authentication**
   - Multi-user support
   - User-specific calendars
   - Sharing permissions

2. **Advanced Recurrence**
   - Custom recurrence patterns (e.g., "Every 2 weeks on Monday")
   - Exception dates for recurring events
   - Edit single occurrence vs. all occurrences

3. **Event Reminders**
   - Email notifications
   - Push notifications
   - Custom reminder times

4. **Calendar Integration**
   - Import/export (iCal format)
   - Google Calendar sync
   - Outlook integration

5. **Enhanced UI**
   - Drag-and-drop event rescheduling
   - Event search and filtering
   - Multiple calendar views (Agenda, 3-day view)
   - Dark mode

6. **Performance Optimizations**
   - Virtual scrolling for large event lists
   - Event caching
   - Optimistic UI updates

7. **Mobile Support**
   - Responsive design improvements
   - Touch gestures
   - Mobile-optimized views

8. **Collaboration Features**
   - Event attendees
   - Comments on events
   - Event invitations

## 🐛 Known Issues

- Recurring event instances cannot be individually edited (only the original event)
- Time conflict warnings are logged but not displayed to users
- Large date ranges may have performance issues with many recurring events

## 📝 Development Notes

### Database

The SQLite database file (`database.sqlite`) is created automatically on first run. It's stored in the `backend/` directory and is included in `.gitignore`.

### Environment Variables

Currently, no environment variables are required. The application uses default ports:
- Frontend: 3000
- Backend: 5000

To customize, you can:
- Modify `frontend/vite.config.ts` for frontend port
- Set `PORT` environment variable for backend port

### Building for Production

```bash
# Build frontend
cd frontend
npm run build

# Build backend
cd ../backend
npm run build
```

The frontend build output will be in `frontend/dist/` and can be served by any static file server.

## 📄 License

This project is created for educational purposes as part of a Computer Use Tutor Assignment.

## 👥 Contributors

- Built as a high-fidelity Google Calendar clone
- Focus on UI/UX accuracy and smooth interactions
- Comprehensive backend logic for event management

---

**Note**: This is a clone project for educational purposes. Google Calendar is a trademark of Google LLC.

