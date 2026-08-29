import { useState, type SubmitEvent } from 'react';

import {
  joinEvent,
  type AvailabilitySlotData,
} from '../api/schedulerApi';
import type { EventDate } from '../types/scheduler';
import { formatEventDate } from '../utils/date';

import NoticeModal from './NoticeModal';

interface JoinEventFormProps {
  publicId: string;
  eventDates: EventDate[];
  onJoined: () => void;
}

function createEmptyAvailability(
  eventDateId: number,
): AvailabilitySlotData {
  return {
    event_date_id: eventDateId,
    start_time: '',
    end_time: '',
  };
}

function JoinEventForm({
  publicId,
  eventDates,
  onJoined,
}: JoinEventFormProps) {
  const [name, setName] = useState('');
  const [availability, setAvailability] = useState<
    AvailabilitySlotData[]
  >([]);
  const [showNotice, setShowNotice] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function isDateSelected(eventDateId: number): boolean {
    return availability.some(
      (slot) => slot.event_date_id === eventDateId,
    );
  }

  function toggleDate(eventDateId: number) {
    if (isDateSelected(eventDateId)) {
      setAvailability((current) =>
        current.filter(
          (slot) => slot.event_date_id !== eventDateId,
        ),
      );

      return;
    }

    setAvailability((current) => [
      ...current,
      createEmptyAvailability(eventDateId),
    ]);
  }

  function updateSlot(
    index: number,
    field: keyof AvailabilitySlotData,
    value: string,
  ) {
    setAvailability((current) =>
      current.map((slot, slotIndex) =>
        slotIndex === index
          ? { ...slot, [field]: value }
          : slot,
      ),
    );
  }

  function addAvailability(eventDateId: number) {
    setAvailability((current) => [
      ...current,
      createEmptyAvailability(eventDateId),
    ]);
  }

  function removeAvailability(index: number) {
    setAvailability((current) =>
      current.filter((_, slotIndex) => slotIndex !== index),
    );
  }

  function getSlotsForDate(eventDateId: number) {
    return availability
      .map((slot, index) => ({
        slot,
        index,
      }))
      .filter(
        ({ slot }) => slot.event_date_id === eventDateId,
      );
  }

  function validateForm(): string | null {
    if (!name.trim()) {
      return 'Please enter your name.';
    }

    if (availability.length === 0) {
      return 'Please select at least one date.';
    }

    const hasEmptySlot = availability.some(
      (slot) => !slot.start_time || !slot.end_time,
    );

    if (hasEmptySlot) {
      return 'Please complete all availability times.';
    }

    const hasInvalidSlot = availability.some(
      (slot) => slot.start_time >= slot.end_time,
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
    setError(null);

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

      const response = await joinEvent(publicId, {
        name: name.trim(),
        availability,
      });

      localStorage.setItem(
        `participant_${publicId}`,
        JSON.stringify({
          id: response.participant.id,
          token: response.participant_token,
        }),
      );

      onJoined();
    } catch (error) {
      console.error(error);
      setError('Could not join the event.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="join-section">
      <div className="form-card">
        <div className="form-header">
          <h2>Join this event</h2>

          <p>
            Choose the dates and times when you're available.
          </p>
        </div>

        <form
          className="join-form"
          onSubmit={handleSubmit}
        >
          <div className="form-group">
            <label htmlFor="name">Your name</label>

            <input
              id="name"
              className="text-input"
              type="text"
              value={name}
              onChange={(event) =>
                setName(event.target.value)
              }
              placeholder="Enter your name"
              autoComplete="name"
            />
          </div>

          <div className="form-group">
            <div className="form-group-header">
              <h3>Available dates</h3>
              <span>Select one or more</span>
            </div>

            <div className="date-options">
              {eventDates.map((eventDate) => {
                const selected = isDateSelected(
                  eventDate.id,
                );

                return (
                  <label
                    className={`date-option ${
                      selected ? 'selected' : ''
                    }`}
                    key={eventDate.id}
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() =>
                        toggleDate(eventDate.id)
                      }
                    />

                    <span className="date-option-content">
                      <span className="date-option-day">
                        {formatEventDate(eventDate.date, {
                          weekday: 'long',
                        })}
                      </span>

                      <span className="date-option-date">
                        {formatEventDate(eventDate.date, {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {eventDates.map((eventDate) => {
            const slots = getSlotsForDate(eventDate.id);

            if (slots.length === 0) {
              return null;
            }

            return (
              <div
                className="availability-editor"
                key={eventDate.id}
              >
                <div className="availability-editor-header">
                  <div>
                    <h3>
                      {formatEventDate(eventDate.date)}
                    </h3>

                    <p>
                      When are you available?
                    </p>
                  </div>
                </div>

                <div className="time-slots">
                  {slots.map(({ slot, index }) => (
                    <div
                      className="time-slot-row"
                      key={index}
                    >
                      <input
                        className="time-input"
                        type="time"
                        value={slot.start_time}
                        onChange={(event) =>
                          updateSlot(
                            index,
                            'start_time',
                            event.target.value,
                          )
                        }
                      />

                      <span className="time-separator">
                        to
                      </span>

                      <input
                        className="time-input"
                        type="time"
                        value={slot.end_time}
                        onChange={(event) =>
                          updateSlot(
                            index,
                            'end_time',
                            event.target.value,
                          )
                        }
                      />

                      {slots.length > 1 && (
                        <button
                          className="remove-button"
                          type="button"
                          onClick={() =>
                            removeAvailability(index)
                          }
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <button
                  className="secondary-button"
                  type="button"
                  onClick={() =>
                    addAvailability(eventDate.id)
                  }
                >
                  + Add another time
                </button>
              </div>
            );
          })}

          {error && (
            <p className="form-error">{error}</p>
          )}

          <button
            className="primary-button submit-button"
            type="submit"
            disabled={submitting}
          >
            {submitting
              ? 'Joining...'
              : 'Join Event'}
          </button>
        </form>
      </div>

      {showNotice && (
        <NoticeModal
          title="Heads up!"
          agreed={agreed}
          onAgreementChange={setAgreed}
          onCancel={() => setShowNotice(false)}
          onAgree={handleAgree}
          >
            <p>
              Your participation information is saved to this
              browser and device.
            </p>

            <p>
              If you switch browser or devices, including using
              incognito mode, your saved participation information
              will not be available there.
            </p>
          </NoticeModal>
      )}
    </section>
  );
}

export default JoinEventForm;