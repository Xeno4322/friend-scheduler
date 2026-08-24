import type { Event } from '../types/scheduler';
import { formatEventDate } from '../utils/date';

interface ParticipantListProps {
  event: Event;
  myParticipantId: number | null;
}

function ParticipantList({
  event,
  myParticipantId,
}: ParticipantListProps) {
  return (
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
                  <span className="you-badge">You</span>
                )}
              </h3>
            </div>

            <div className="participant-availability">
              {event.event_dates.map((eventDate) => {
                const slots = participant.availability_slots.filter(
                  (slot) => slot.event_date_id === eventDate.id,
                );

                if (slots.length === 0) {
                  return null;
                }

                return (
                  <div className="availability-date" key={eventDate.id}>
                    <h4>
                      {formatEventDate(eventDate.date, {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </h4>

                    <div className="time-slots">
                      {slots.map((slot) => (
                        <span className="time-slot" key={slot.id}>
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
  );
}

export default ParticipantList;