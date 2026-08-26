import { useNavigate } from 'react-router-dom';

import CreateEventForm from '../components/CreateEventForm';

function CreateEventPage() {
  const navigate = useNavigate();

  return (
    <main className="page">
      <div className="home-container">
        <p className="eyebrow">Friend Scheduler</p>
        <h1>Create Event</h1>
        <CreateEventForm />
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

export default CreateEventPage;