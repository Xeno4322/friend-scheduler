import { useEffect, useState } from 'react';
import { Routes, Route, Navigate, useParams } from 'react-router-dom';
import { getEvent } from './api/schedulerApi';
import type { Event } from './types/scheduler';
import JoinEventForm from './components/JoinEventForm'
import EditAvailabilityForm from './components/EditAvailabilityForm';

function EventPage() {
  const { publicId } = useParams<{ publicId: string }>();

  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [myParticipantId, setMyParticipantId] = useState<number | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [myParticipantToken, setMyParticipantToken] = useState<string | null>(null);

  // Load event
  useEffect(() => {
    async function loadEvent() {
        if(!publicId) {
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

      localStorage.removeItem(
        `participant_${publicId}`,
      );
    }
  }, [publicId]);

  if (loading) {
    return <h1>Loading event...</h1>;
  }

  if (error) {
    return <h1>{error}</h1>;
  }

  if (!event) {
    return <h1>Event not found.</h1>;
  }

  if (!publicId){
    return <h1>Event ID is missing</h1>
  }

  const myParticipant = event.participants.find(
    (participant) => participant.id === myParticipantId,
  );

  return (
    <div>
      <h1>{event.name}</h1>

      <p>
        Date: {new Date(event.date).toLocaleDateString()}
      </p>
      
      <p>
        Created by: {event.creator_name}
      </p>

      <h2>Participants</h2>

      {event.participants.map((participant) => (
        <div key={participant.id}>
          <h3>
            {participant.name}
            {participant.id === myParticipantId && ' (You)'}
          </h3>

          {participant.availability_slots.map((slot) => (
            <p key={slot.id}>
              {slot.start_time} - {slot.end_time}
            </p>
          ))} 
        </div>
      ))}

      {myParticipantId === null ? (
        <JoinEventForm
          publicId={publicId}
          onJoined={() => {
            window.location.reload();
          }}
        />
      ) : isEditing ? (
        <EditAvailabilityForm
          participantId={myParticipantId}
          participantToken={myParticipantToken!}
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
        <section>
          <h2>You're participating!</h2>

          <button 
            type="button"
            onClick={() => setIsEditing(true)}
          >
            Edit My Availability
          </button>
        </section>
      )}
    </div>
  );
}

function HomePage() {
  return (
    <div>
      <h1>Friend Scheduler</h1>

      <p>
        Create an event or join an existing event.
      </p>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      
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