import { useState, type SubmitEvent } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  createEvent,
  type CreateEventDate,
} from '../api/schedulerApi';

import NoticeModal from './NoticeModal';

function createEmptyAvailability(): CreateEventDate['availability'][number] {
  return {
    start_time: '',
    end_time: '',
  };
}

function createEmptyEventDate(): CreateEventDate {
  return {
    date: '',
    availability: [createEmptyAvailability()],
  };
}

function CreateEventForm() {
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [creatorName, setCreatorName] = useState('');

  const [dates, setDates] = useState<CreateEventDate[]>([
    createEmptyEventDate(),
  ]);

  const [showNotice, setShowNotice] = useState(false);
  const [agreed, setAgreed] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function updateDate(dateIndex: number, value: string) {
    setDates((current) =>
      current.map((eventDate, index) =>
        index === dateIndex
          ? { ...eventDate, date: value }
          : eventDate,
      ),
    );
  }

  function addDate() {
    setDates((current) => [
      ...current,
      createEmptyEventDate(),
    ]);
  }

  function removeDate(dateIndex: number) {
    setDates((current) =>
      current.filter((_, index) => index !== dateIndex),
    );
  }

  function updateAvailability(
    dateIndex: number,
    slotIndex: number,
    field: keyof CreateEventDate['availability'][number],
    value: string,
  ) {
    setDates((current) =>
      current.map((eventDate, index) =>
        index === dateIndex
          ? {
              ...eventDate,
              availability: eventDate.availability.map(
                (slot, index) =>
                  index === slotIndex
                    ? { ...slot, [field]: value }
                    : slot,
              ),
            }
          : eventDate,
      ),
    );
  }

  function addAvailability(dateIndex: number) {
    setDates((current) =>
      current.map((eventDate, index) =>
        index === dateIndex
          ? {
              ...eventDate,
              availability: [
                ...eventDate.availability,
                createEmptyAvailability(),
              ],
            }
          : eventDate,
      ),
    );
  }

  function removeAvailability(
    dateIndex: number,
    slotIndex: number,
  ) {
    setDates((current) =>
      current.map((eventDate, index) =>
        index === dateIndex
          ? {
              ...eventDate,
              availability: eventDate.availability.filter(
                (_, index) => index !== slotIndex,
              ),
            }
          : eventDate,
      ),
    );
  }

  function validateForm(): string | null {
    if (!name.trim()) {
      return 'Please enter an event name.';
    }

    if (!creatorName.trim()) {
      return 'Please enter your name.';
    }

    if (dates.some((eventDate) => !eventDate.date)) {
      return 'Please select a date for every event date.';
    }

    const uniqueDates = new Set(
      dates.map((eventDate) => eventDate.date),
    );

    if (uniqueDates.size !== dates.length) {
      return 'Each event date must be different.';
    }

    const hasEmptySlot = dates.some((eventDate) =>
      eventDate.availability.some(
        (slot) => !slot.start_time || !slot.end_time,
      ),
    );

    if (hasEmptySlot) {
      return 'Please complete all availability times.';
    }

    const hasInvalidSlot = dates.some((eventDate) =>
      eventDate.availability.some(
        (slot) => slot.start_time >= slot.end_time,
      ),
    );

    if (hasInvalidSlot) {
      return 'End time must be later than start time.';
    }

    return null;
  }

  async function handleSubmit(
    event: SubmitEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    setAgreed(false);
    setShowNotice(true);
  }

  async function handleAgree() {
    setShowNotice(false);

    try {
      setSubmitting(true);

      const result = await createEvent({
        name: name.trim(),
        creator_name: creatorName.trim(),
        dates,
      });

      localStorage.setItem(
        `participant_${result.event.public_id}`,
        JSON.stringify({
          id: result.participant_id,
          token: result.participant_token,
        }),
      );

      localStorage.setItem(
        `creator_${result.event.public_id}`,
        result.creator_token,
      );

      navigate(`/event/${result.event.public_id}`);
    } catch (error) {
      console.error(error);
      setError('Could not create the event.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="name">Event name</label>

          <input
            id="name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Enter event name"
          />
        </div>

        <div>
          <label htmlFor="creator-name">Your name</label>

          <input
            id="creator-name"
            type="text"
            value={creatorName}
            onChange={(event) =>
              setCreatorName(event.target.value)
            }
            placeholder="Enter your name"
          />
        </div>

        <h3>Event dates</h3>

        {dates.map((eventDate, dateIndex) => (
          <div key={dateIndex}>
            <h4>Date {dateIndex + 1}</h4>

            <input
              type="date"
              value={eventDate.date}
              onChange={(event) =>
                updateDate(dateIndex, event.target.value)
              }
            />

            {dates.length > 1 && (
              <button
                type="button"
                className="secondary-button"
                onClick={() => removeDate(dateIndex)}
              >
                Remove Date
              </button>
            )}

            <h4>Availability</h4>

            {eventDate.availability.map(
              (slot, slotIndex) => (
                <div className="time-slot-row" key={slotIndex}>
                  <input
                    className="time-input"
                    type="time"
                    value={slot.start_time}
                    onChange={(event) =>
                      updateAvailability(
                        dateIndex,
                        slotIndex,
                        'start_time',
                        event.target.value,
                      )
                    }
                  />

                  <span className="time-separator">-</span>

                  <input
                    className="time-input"
                    type="time"
                    value={slot.end_time}
                    onChange={(event) =>
                      updateAvailability(
                        dateIndex,
                        slotIndex,
                        'end_time',
                        event.target.value,
                      )
                    }
                  />

                  {eventDate.availability.length > 1 && (
                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() =>
                        removeAvailability(
                          dateIndex,
                          slotIndex,
                        )
                      }
                    >
                      Remove
                    </button>
                  )}
                </div>
              ),
            )}

            <button
              type="button"
              className="secondary-button"
              onClick={() => addAvailability(dateIndex)}
            >
              + Add another time
            </button>
          </div>
        ))}

        <button
          type="button"
          className="secondary-button"
          onClick={addDate}
        >
          + Add another date
        </button>

        {error && <p>{error}</p>}

        <button
          type="submit"
          className="primary-button"
          disabled={submitting}
        >
          {submitting ? 'Creating...' : 'Create Event'}
        </button>
      </form>

      {showNotice && (
        <NoticeModal
          title="Heads up!"
          agreed={agreed}
          onAgreementChange={setAgreed}
          onCancel={() => setShowNotice(false)}
          onAgree={handleAgree}
        >
          <p>
            Creating this event is not linked to an account. Your
            creator access is saved to this browser and device.
          </p>

          <p>
            If you switch browsers or devices, including using
            incognito mode, your creator access will not be available
            there.
          </p>

          <p>
            You can save the event link if you want to view the event
            information from another browser or device.
          </p>
        </NoticeModal>
      )}
    </section>
  );
}

export default CreateEventForm;