import { useEffect, useState } from 'react';
import {
  Routes,
  Route,
  Navigate,
  useParams,
  useNavigate,
} from 'react-router-dom';
import {
  getEvent,
  getEvents,
} from './api/schedulerApi';
import type { Event } from './types/scheduler';
import JoinEventForm from './components/JoinEventForm';
import EditAvailabilityForm from './components/EditAvailabilityForm';
import CreateEventForm from './components/CreateEventForm';

function CreateEventPage() {
  return (
    <div>
      <h1>Create Event</h1>

      <CreateEventForm />
    </div>
  );
}

function EventPage() {
  const { publicId } = useParams<{ publicId: string }>();

  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [myParticipantId, setMyParticipantId] = useState<number | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [myParticipantToken, setMyParticipantToken] = useState<string | null>(
    null,
  );
  const [shareMessage, setShareMessage] = useState<string | null>(null);

  // Load event
  useEffect(() => {
    async function loadEvent() {
      if (!publicId) {
        setError('Event ID is missing.');
        setLoading(false);
        return;
      }

      try {
        const data = await getEvent(publicId);
        setEvent(data.event);
      } catch (err) {
        setError('Could not load event.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    loadEvent();
  }, [publicId]);

  // Load saved participant information
  useEffect(() => {
    if (!publicId) {
      return;
    }

    const savedParticipant = localStorage.getItem(
      `participant_${publicId}`,
    );

    if (!savedParticipant) {
      return;
    }

    try {
      const parsed = JSON.parse(savedParticipant);

      setMyParticipantId(parsed.id);
      setMyParticipantToken(parsed.token);
    } catch (err) {
      console.error('Invalid participant data:', err);

      localStorage.removeItem(`participant_${publicId}`);
    }
  }, [publicId]);

  async function handleShare() {
    const shareUrl = window.location.href;

    try {
      if (navigator.share) {
        await navigator.share({
          title: event?.name ?? 'Friend Scheduler Event',
          text: 'Join this event on Friend Scheduler.',
          url: shareUrl,
        });

        return;
      }

      await navigator.clipboard.writeText(shareUrl);

      setShareMessage('Link copied!');

      setTimeout(() => {
        setShareMessage(null);
      }, 2000);
    } catch (err) {
      // User cancelling the native share dialog is not an error.
      if (
        err instanceof DOMException &&
        err.name === 'AbortError'
      ) {
        return;
      }

      console.error('Could not share event:', err);
      setShareMessage('Could not share the event.');
    }
  }

  if (loading) {
    return (
      <main className="page">
        <div className="loading-card">
          <p>Loading event...</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="page">
        <div className="error-card">
          <h1>Something went wrong</h1>
          <p>{error}</p>
        </div>
      </main>
    );
  }

  if (!event) {
    return (
      <main className="page">
        <div className="error-card">
          <h1>Event not found</h1>
          <p>This event may no longer exist.</p>
        </div>
      </main>
    );
  }

  if (!publicId) {
    return (
      <main className="page">
        <div className="error-card">
          <h1>Event ID is missing</h1>
        </div>
      </main>
    );
  }

  const myParticipant = event.participants.find(
    (participant) => participant.id === myParticipantId,
  );

  return (
    <main className="page">
      <div className="event-container">

        {/* Event Header */}
        <header className="event-header">
          <div className="event-header-content">
            <div>
              <p className="eyebrow">Friend Scheduler</p>

              <h1>{event.name}</h1>

              <div className="event-meta">
                <span>
                  📅{' '}
                  {new Date(event.date).toLocaleDateString(
                    undefined,
                    {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    },
                  )}
                </span>

                <span>
                  👤 Created by {event.creator_name}
                </span>
              </div>
            </div>

            <div className="share-container">
              <button
                type="button"
                className="secondary-button"
                onClick={handleShare}
              >
                🔗 Share Event
              </button>

              {shareMessage && (
                <span className="share-message">
                  {shareMessage}
                </span>
              )}
            </div>
          </div>
        </header>

        {/* Participants */}
        <section className="participants-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Who's coming?</p>
              <h2>Participants</h2>
            </div>

            <span className="participant-count">
              {event.participants.length}
            </span>
          </div>

          <div className="participants-list">
            {event.participants.map((participant) => (
              <article
                className={`participant-card ${
                  participant.id === myParticipantId
                    ? 'participant-card-you'
                    : ''
                }`}
                key={participant.id}
              >
                <div className="participant-header">
                  <h3>
                    {participant.name}

                    {participant.id === myParticipantId && (
                      <span className="you-badge">
                        You
                      </span>
                    )}
                  </h3>
                </div>

                <div className="participant-availability">
                  {event.event_dates.map((eventDate) => {
                    const slots =
                      participant.availability_slots.filter(
                        (slot) =>
                          slot.event_date_id === eventDate.id,
                      );

                    if (slots.length === 0) {
                      return null;
                    }

                    return (
                      <div
                        className="availability-date"
                        key={eventDate.id}
                      >
                        <h4>
                          {new Date(
                            eventDate.date,
                          ).toLocaleDateString(
                            undefined,
                            {
                              weekday: 'short',
                              month: 'short',
                              day: 'numeric',
                            },
                          )}
                        </h4>

                        <div className="time-slots">
                          {slots.map((slot) => (
                            <span
                              className="time-slot"
                              key={slot.id}
                            >
                              {slot.start_time.slice(0, 5)}
                              {' – '}
                              {slot.end_time.slice(0, 5)}
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Join / Edit */}
        <section className="action-section">
          {myParticipantId === null ? (
            <JoinEventForm
              publicId={publicId}
              eventDates={event.event_dates}
              onJoined={() => {
                window.location.reload();
              }}
            />
          ) : isEditing ? (
            <EditAvailabilityForm
              participantId={myParticipantId}
              participantToken={myParticipantToken!}
              eventDates={event.event_dates}
              initialAvailability={
                myParticipant?.availability_slots ?? []
              }
              onUpdated={() => {
                window.location.reload();
              }}
              onCancel={() => {
                setIsEditing(false);
              }}
            />
          ) : (
            <div className="participating-card">
              <div>
                <p className="eyebrow">You're in!</p>

                <h2>You're participating</h2>

                <p>
                  Your availability has been saved.
                </p>
              </div>

              <button
                type="button"
                className="primary-button"
                onClick={() => setIsEditing(true)}
              >
                Edit My Availability
              </button>
            </div>
          )}
        </section>

      </div>
    </main>
  );
}

function HomePage() {
  const navigate = useNavigate();

  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadEvents() {
      try {
        const data = await getEvents();
        setEvents(data.events);
      } catch (err) {
        console.error(err);
        setError('Could not load events.');
      } finally {
        setLoading(false);
      }
    }

    loadEvents();
  }, []);

  return (
    <main className="page">
      <div className="home-container">
        <p className="eyebrow">Friend Scheduler</p>

        <h1>Plan time with your friends.</h1>

        <p>
          Create an event or join an existing event.
        </p>

        <div className="home-actions">
          <button
            type="button"
            className="primary-button"
            onClick={() => navigate('/create')}
          >
            Create an Event
          </button>

          <button
            type="button"
            className="secondary-button"
            disabled
          >
            Join an Event
          </button>
        </div>

        <section>
          <h2>Events</h2>

          {loading && <p>Loading events...</p>}

          {error && <p>{error}</p>}

          {!loading && !error && events.length === 0 && (
            <p>No events yet.</p>
          )}

          {!loading && !error && events.length > 0 && (
            <div>
              {events.map((event) => (
                <article key={event.id}>
                  <h3>{event.name}</h3>

                  <p>
                    📅{' '}
                    {new Date(event.date).toLocaleDateString(
                      undefined,
                      {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      },
                    )}
                  </p>

                  <p>
                    👤 Created by {event.creator_name}
                  </p>

                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/event/${event.public_id}`)
                    }
                  >
                    View Event
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>

        <p className="coming-soon">
          Joining an event from the homepage is coming soon.
        </p>
      </div>
    </main>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />

      <Route
        path="/create"
        element={<CreateEventPage />}
      />

      <Route
        path="/event/:publicId"
        element={<EventPage />}
      />

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}

export default App;