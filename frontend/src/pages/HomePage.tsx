import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { getEvents } from '../api/schedulerApi';
import type { Event } from '../types/scheduler';

import { getEventDisplayStatus } from '../utils/eventStatus';
import { formatEventDate } from '../utils/date';
import { sortEvents } from '../utils/eventSorting';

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

  const sortedEvents = sortEvents(events);

  return (
    <main className="page">
      <div className="home-container">
        <p className="eyebrow">Friend Scheduler</p>

        <h1>Plan time with your friends.</h1>

        <p>Create an event or join an existing event.</p>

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
            onClick={() => navigate('/join')}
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

          {!loading && !error && sortedEvents.length > 0 && (
            <div>
              {sortedEvents.map((event) => {
                const displayStatus = getEventDisplayStatus(event);

                return (
                  <article key={event.id}>
                    <h3>{event.name}</h3>

                    <p>
                      Status:{' '}
                      {displayStatus.charAt(0).toUpperCase() +
                        displayStatus.slice(1)}
                    </p>

                    <div>
                      <p>📅 Possible dates</p>

                      <ul>
                        {event.event_dates.map((eventDate) => (
                          <li key={eventDate.id}>
                            {formatEventDate(eventDate.date)}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <p>👤 Created by {event.creator_name}</p>

                    <button
                      type="button"
                      className="event-view-button"
                      onClick={() => navigate(`/event/${event.public_id}`)}
                    >
                      View Event
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default HomePage;
