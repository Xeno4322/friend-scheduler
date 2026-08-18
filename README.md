# Friend Scheduler

A responsive group scheduling web application designed to help friends find the best time to meet.

The main goal of this project is to make scheduling between multiple people simple. Each participant can provide multiple periods of availability, and the application determines when everyone can meet or, when that is not possible, finds the time that accommodates the most people.

> 🚧 **This project is currently under development.**

---

## 🎯 Project Goal

Finding a time to meet with a group of friends can become surprisingly difficult when everyone has different schedules.

**Friend Scheduler** is designed to solve this by allowing users to:

- Create an event for a specific date.
- Enter their name and available times.
- Join an existing event.
- Add multiple availability periods.
- See when everyone is available.
- Find the best alternative when nobody is available at the same time.
- See who cannot attend a particular time.
- Update their availability if their schedule changes.
- Allow event creators to remove unwanted participants.

The application is intended to work on both **desktop/laptop and mobile devices**.

---

## ✨ Features

### Event Management

- [x] Create an event
- [x] Specify event name
- [x] Specify event date
- [x] Specify event creator
- [ ] View events by date
- [x] Allow multiple events on the same day
- [ ] Event creator controls
- [ ] Remove participants from an event

### Participants

- [x] Join an existing event
- [x] Enter participant name
- [x] Generate a participant token
- [x] Edit participant availability
- [ ] Remove participants
- [ ] Handle participant access securely

### Availability

Participants can enter multiple availability periods.

For example:

```text
12:00 - 14:00
18:00 - 22:00
```

A participant can therefore be available at multiple separate periods during the day.

### Schedule Calculation

The application will determine:

1. **Times when everyone is available.**

2. **If nobody is available for the same period:**
   - Find the time with the fewest unavailable participants.
   - Show which participants cannot attend.

3. **If multiple possible times have the same availability:**
   - Show all equally suitable time periods.
   - Allow the group to choose their preferred time.

#### Example: Everyone Available

```text
19:00 - 20:00

Available:
✓ Louis
✓ Alex
✓ John
✓ Sarah

Everyone can attend!
```

#### Example: Not Everyone Available

```text
20:00 - 21:00

Available:
✓ Louis
✓ Alex
✓ Sarah

Unavailable:
✗ John

3 / 4 participants can attend.
```

#### Example: Multiple Best Times

```text
Best Times

19:00 - 20:00    4 / 4 available
20:00 - 21:00    4 / 4 available
21:00 - 22:00    3 / 4 available
```

In this example, both **19:00 - 20:00** and **20:00 - 21:00** are equally suitable because everyone is available during those periods.

---

## 🛠️ Tech Stack

### Frontend

- React
- TypeScript
- Vite
- ESLint

### Backend

- Laravel
- PHP
- Laravel API

### Database

- MySQL

### Development Environment

- Node.js
- npm
- Composer
- PHP

---

## 📁 Project Structure

```text
Scheduler/
│
├── backend/
│   ├── app/
│   │   ├── Http/
│   │   │   └── Controllers/
│   │   └── Models/
│   │
│   ├── database/
│   │   └── migrations/
│   │
│   ├── routes/
│   │   └── api.php
│   │
│   └── ...
│
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   └── ...
│   │
│   └── ...
│
└── README.md
```

---

## 🗄️ Database

The current database structure consists of three main entities:

```text
Events
   │
   └── Participants
          │
          └── Availability Slots
```

### Events

Stores information about the scheduled event.

| Column | Description |
|---|---|
| `id` | Internal database ID |
| `public_id` | Public identifier used for sharing events |
| `name` | Event name |
| `date` | Date of the event |
| `creator_name` | Name of the event creator |
| `creator_token` | Token used for creator authorization |
| `created_at` | Creation timestamp |
| `updated_at` | Last update timestamp |

### Participants

Stores people participating in an event.

| Column | Description |
|---|---|
| `id` | Internal database ID |
| `event_id` | Event the participant belongs to |
| `name` | Participant name |
| `participant_token` | Token used to authorize participant changes |
| `created_at` | Creation timestamp |
| `updated_at` | Last update timestamp |

### Availability Slots

Stores each participant's available periods.

| Column | Description |
|---|---|
| `id` | Internal database ID |
| `participant_id` | Participant who owns the availability |
| `start_time` | Beginning of availability |
| `end_time` | End of availability |
| `created_at` | Creation timestamp |
| `updated_at` | Last update timestamp |

A participant can have multiple availability slots.

For example:

```text
Louis
├── 12:00 - 14:00
└── 18:00 - 22:00
```

---

## 🔌 Current API

The Laravel backend currently provides functionality for creating events, retrieving events, joining events, and updating participant availability.

### Create Event

```http
POST /api/events
```

Example request:

```json
{
    "name": "Gaming Night",
    "date": "2026-08-22",
    "creator_name": "Louis"
}
```

Example response:

```json
{
    "message": "Event created successfully.",
    "event": {
        "public_id": "1uql2n03f840CNXc",
        "name": "Gaming Night",
        "date": "2026-08-22",
        "creator_name": "Louis"
    }
}
```

### View Event

```http
GET /api/events/{publicId}
```

Returns the event together with its participants and their availability slots.

Example structure:

```json
{
    "event": {
        "id": 3,
        "public_id": "1uql2n03f840CNXc",
        "name": "Gaming Night",
        "date": "2026-08-22",
        "creator_name": "Louis",
        "participants": [
            {
                "id": 2,
                "name": "Louis",
                "availability_slots": [
                    {
                        "start_time": "12:00:00",
                        "end_time": "14:00:00"
                    },
                    {
                        "start_time": "18:00:00",
                        "end_time": "22:00:00"
                    }
                ]
            }
        ]
    }
}
```

### Join Event

```http
POST /api/events/{publicId}/participants
```

Participants can provide multiple availability periods when joining.

Example request:

```json
{
    "name": "Alex",
    "availability": [
        {
            "start_time": "13:00",
            "end_time": "16:00"
        },
        {
            "start_time": "19:00",
            "end_time": "23:00"
        }
    ]
}
```

The API generates a unique participant token for the participant.

### Update Availability

```http
PUT /api/participants/{participant}/availability
```

Participants can update their availability using their participant token.

Example request:

```json
{
    "participant_token": "YOUR_PARTICIPANT_TOKEN",
    "availability": [
        {
            "start_time": "13:00",
            "end_time": "16:00"
        },
        {
            "start_time": "18:00",
            "end_time": "20:00"
        },
        {
            "start_time": "22:00",
            "end_time": "23:00"
        }
    ]
}
```

---

## 🔐 Participant Access

The application currently uses randomly generated tokens to identify participants.

Each participant receives a unique token when joining an event.

These tokens are used when modifying their availability so that another participant cannot simply modify someone else's schedule.

The event creator also receives a separate creator token for future event management functionality.

> Tokens should be treated as private credentials and should not be shared publicly.

---

## 📱 Responsive Design

The application is intended to support:

- 📱 Mobile phones
- 📲 Tablets
- 💻 Laptops
- 🖥️ Desktop computers

The scheduling interface will be designed around usability on smaller screens while still taking advantage of larger desktop displays.

---

## 🧮 Scheduling Algorithm

One of the main components of this project will be the scheduling algorithm.

The algorithm will compare the availability slots of every participant and divide the day into relevant time periods.

The goal is to identify:

### 1. Everyone Available

If every participant is available during a period:

```text
19:00 - 20:00

✓ Louis
✓ Alex
✓ John
✓ Sarah

100% availability
```

This should be presented as the **best possible time**.

### 2. Nobody Has Full Availability

If no period is available for everyone, the application will find the period with the highest number of available participants.

For example:

```text
20:00 - 21:00

✓ Louis
✓ Alex
✓ Sarah
✗ John

3 / 4 participants can attend.
```

The application should also identify exactly who cannot attend.

### 3. Multiple Possible Times

If multiple periods have the same availability, the application may present all of them rather than arbitrarily selecting only one.

Example:

```text
Best Times

19:00 - 20:00    4 / 4 available
20:00 - 21:00    4 / 4 available
21:00 - 22:00    3 / 4 available
```

This gives the group flexibility when deciding their final schedule.

---

## 🚧 Development Roadmap

### Phase 1 — Backend

- [x] Laravel project setup
- [x] Database setup
- [x] Event model
- [x] Participant model
- [x] Availability slot model
- [x] Event creation API
- [x] Event retrieval API
- [x] Participant joining API
- [x] Availability update API
- [ ] Participant removal
- [ ] Schedule calculation algorithm
- [ ] API validation improvements
- [ ] Security review

### Phase 2 — Frontend

- [x] React application setup
- [ ] Event creation page
- [ ] Event joining page
- [ ] Event schedule view
- [ ] Availability input interface
- [ ] Availability editing
- [ ] Participant list
- [ ] Best-time calculation display
- [ ] Mobile responsive interface
- [ ] Desktop responsive interface

### Phase 3 — Integration

- [ ] Connect React frontend to Laravel API
- [ ] Handle participant tokens
- [ ] Handle creator tokens
- [ ] Error handling
- [ ] Loading states
- [ ] Form validation
- [ ] Empty states
- [ ] Responsive testing

### Phase 4 — Deployment

- [ ] Production database
- [ ] Laravel production configuration
- [ ] React production build
- [ ] Free hosting setup
- [ ] Domain/subdomain setup
- [ ] HTTPS
- [ ] Production testing

---

## 💡 Future Ideas

Possible features that may be added later:

- Shareable event links
- Copy event link button
- Calendar-style availability selection
- Automatic timezone handling
- Event expiration
- Participant nickname/avatar
- Better visualization of overlapping availability
- Optional event descriptions
- Dark mode
- PWA/mobile installation
- Export event schedule
- Anonymous participation
- Event creator management controls
- Event deletion
- Event editing
- Ability to select a preferred meeting duration

---

## 📌 Current Status

| Component | Status |
|---|---|
| Laravel backend | 🟢 Functional prototype |
| Database | 🟢 Functional |
| Event API | 🟢 Functional |
| Participant API | 🟢 Functional |
| Availability API | 🟢 Functional |
| Schedule algorithm | 🔴 Not implemented |
| React frontend | 🟡 Initial development |
| Frontend/API integration | 🔴 Not started |
| Responsive UI | 🔴 Not started |
| Production deployment | 🔴 Not started |

### Current Development Focus

The backend API has been successfully tested for:

- Event creation
- Event retrieval
- Participant joining
- Multiple availability slots
- Availability updates
- Participant token authorization

The next major development stage is building the React frontend and connecting it to the Laravel API.

---

## 👨‍💻 Author

**Louis / Xeno4322**

This is a personal full-stack development project created to experiment with:

- React
- TypeScript
- Laravel
- REST APIs
- Database design
- Authentication using tokens
- Scheduling algorithms
- Responsive web design
- Full-stack application deployment

---

## 📄 License

This project is currently intended as a personal project.

License information will be added when the project is ready for public distribution.