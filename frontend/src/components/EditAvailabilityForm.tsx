import { useState, type FormEvent } from 'react';

import {
  updateAvailability,
  type AvailabilitySlotData,
} from '../api/schedulerApi';
import type { EventDate } from '../types/scheduler';
import { formatEventDate } from '../utils/date';

interface EditAvailabilityFormProps {
  participantId: number;
  participantToken: string;
  eventDates: EventDate[];
  initialAvailability: AvailabilitySlotData[];
  onUpdated: () => void;
  onCancel: () => void;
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

function normalizeAvailability(
  availability: AvailabilitySlotData[],
): AvailabilitySlotData[] {
  return availability.map((slot) => ({
    event_date_id: slot.event_date_id,
    start_time: slot.start_time.slice(0, 5),
    end_time: slot.end_time.slice(0, 5),
  }));
}

function EditAvailabilityForm({
  participantId,
  participantToken,
  eventDates,
  initialAvailability,
  onUpdated,
  onCancel,
}: EditAvailabilityFormProps) {
  const [availability, setAvailability] = useState<
    AvailabilitySlotData[]
  >(() => normalizeAvailability(initialAvailability));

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
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    setError(null);

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setSubmitting(true);

      await updateAvailability(participantId, {
        participant_token: participantToken,
        availability,
      });

      onUpdated();
    } catch (error) {
      console.error(error);
      setError('Could not update availability.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="edit-section">
      <h2>Edit My Availability</h2>
      <p className="edit-description">
        Update the dates and times when you are available.
      </p>

      <form className="edit-form" onSubmit={handleSubmit}>
        <div className="edit-date-section">
          <div className="edit-form-heading">
            <h3>Available dates</h3>
            <span>Select one or more</span>
          </div>

          <div className="edit-date-options">
            {eventDates.map((eventDate) => (
              <button
                type="button"
                className={`edit-date-option ${
                  isDateSelected(eventDate.id)
                    ? 'selected'
                    : ''
                }`}
                key={eventDate.id}
                onClick={() => toggleDate(eventDate.id)}
              >
                <span>{formatEventDate(eventDate.date)}</span>
              </button>
            ))}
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
                <h3>{formatEventDate(eventDate.date)}</h3>
              </div>

              <h4>Availability times</h4>

              {slots.map(({ slot, index }) => (
                <div className="time-slot-row" key={index}>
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

                  <span className="time-separator">-</span>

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

        {error && <p>{error}</p>}

        <div className="edit-form-actions">
          <button
            className="primary-button"
            type="submit"
            disabled={submitting}
          >
            {submitting ? 'Saving...' : 'Save Changes'}
          </button>

          <button
            className="secondary-button"
            type="button"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}

export default EditAvailabilityForm;