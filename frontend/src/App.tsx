import { Navigate, Route, Routes } from 'react-router-dom';

import HomePage from './pages/HomePage';
import CreateEventPage from './pages/CreateEventPage';
import EventPage from './pages/EventPage';
import JoinEventPage from './pages/JoinEventPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />

      <Route
        path="/create"
        element={<CreateEventPage />}
      />

      <Route
        path="/join"
        element={<JoinEventPage />}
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