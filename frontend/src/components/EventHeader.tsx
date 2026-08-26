import type { Event } from '../types/scheduler';
import { formatEventDate } from '../utils/date';

interface EventHeaderProps {
  event: Event;
  shareMessage: string | null;
  onShare: () => void;
}

function EventHeader({
  event,
  shareMessage,
  onShare,
}: EventHeaderProps) {
  return (
    <header className="event-header">
      <div className="event-header-content">
        <div>
          <p className="eyebrow">Friend Scheduler</p>

          <h1>{event.name}</h1>

          <div className="event-meta">
            <div>
              <span>📅 Possible dates</span>

              <div>
                {event.event_dates.map((eventDate) => (
                  <div key={eventDate.id}>
                    {formatEventDate(eventDate.date)}
                  </div>
                ))}
              </div>
            </div>

            <span>👤 Created by {event.creator_name}</span>
          </div>
        </div>

        <div className="event-header-actions">
          <div className="event-code">
            <span>Event code</span>

            <code>{event.public_id}</code>

            <p>
              Share this code with your friends so they
              can join this event.
            </p>
          </div>

          <div className="share-container">
            <button
              type="button"
              className="secondary-button"
              onClick={onShare}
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
      </div>
    </header>
  );
}

export default EventHeader;