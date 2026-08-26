import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function JoinEventPage() {
  const navigate = useNavigate();

  const [publicId, setPublicId] = useState('');
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedPublicId = publicId.trim();

    if (!trimmedPublicId) {
      setError('Please enter an event code.');
      return;
    }

    setError(null);
    navigate(`/event/${trimmedPublicId}`);
  }

  return (
    <main className="page">
      <div className="home-container">
        <p className="eyebrow">Friend Scheduler</p>

        <h1>Join an Event</h1>

        <p>
          Enter the event code shared with you to find the event.
        </p>

        <form onSubmit={handleSubmit}>
          <div>
            <label htmlFor="event-code">Event code</label>

            <input
              id="event-code"
              type="text"
              value={publicId}
              onChange={(event) => setPublicId(event.target.value)}
              placeholder="Enter event code"
            />
          </div>

          {error && <p>{error}</p>}

          <button
            type="submit"
            className="primary-button"
          >
            Find Event
          </button>
        </form>

        <button
          type="button"
          className="secondary-button"
          onClick={() => navigate('/')}
        >
          Back to Home
        </button>
      </div>
    </main>
  );
}

export default JoinEventPage;