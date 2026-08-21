import { useState } from 'react';
import { joinEvent } from '../api/schedulerApi';
import type { EventDate } from '../types/scheduler';

interface AvailabilitySlot {
    event_date_id: number;
    start_time: string;
    end_time: string;
}

interface JoinEventFormProps {
    publicId: string;
    eventDates: EventDate[];
    onJoined: () => void;
}

function JoinEventForm({
    publicId,
    eventDates,
    onJoined,
}: JoinEventFormProps) {
    const [name, setName] = useState('');

    const [availability, setAvailability] =
        useState<AvailabilitySlot[]>([]);

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    function isDateSelected(eventDateId: number) {
        return availability.some(
            (slot) => slot.event_date_id === eventDateId,
        );
    }

    function toggleDate(eventDateId: number) {
        const selected = isDateSelected(eventDateId);

        if (selected) {
            setAvailability((current) =>
                current.filter(
                    (slot) =>
                        slot.event_date_id !== eventDateId,
                ),
            );

            return;
        }

        setAvailability((current) => [
            ...current,
            {
                event_date_id: eventDateId,
                start_time: '',
                end_time: '',
            },
        ]);
    }

    function updateAvailability(
        index: number,
        field: keyof AvailabilitySlot,
        value: string,
    ) {
        setAvailability((current) =>
            current.map((slot, i) =>
                i === index
                    ? {
                          ...slot,
                          [field]: value,
                      }
                    : slot,
            ),
        );
    }

    function addAvailability(eventDateId: number) {
        setAvailability((current) => [
            ...current,
            {
                event_date_id: eventDateId,
                start_time: '',
                end_time: '',
            },
        ]);
    }

    function removeAvailability(index: number) {
        setAvailability((current) =>
            current.filter((_, i) => i !== index),
        );
    }

    function getSlotsForDate(eventDateId: number) {
        return availability
            .map((slot, index) => ({
                slot,
                index,
            }))
            .filter(
                ({ slot }) =>
                    slot.event_date_id === eventDateId,
            );
    }

    async function handleSubmit(
        event: React.SubmitEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        setError(null);

        if (!name.trim()) {
            setError('Please enter your name.');
            return;
        }

        if (availability.length === 0) {
            setError('Please select at least one date.');
            return;
        }

        const hasEmptySlot = availability.some(
            (slot) =>
                !slot.start_time ||
                !slot.end_time,
        );

        if (hasEmptySlot) {
            setError(
                'Please complete all availability times.',
            );
            return;
        }

        const hasInvalidSlot = availability.some(
            (slot) =>
                slot.start_time >=
                slot.end_time,
        );

        if (hasInvalidSlot) {
            setError(
                'End time must be later than start time.',
            );
            return;
        }

        try {
            setSubmitting(true);

            const response = await joinEvent(
                publicId,
                {
                    name: name.trim(),
                    availability,
                },
            );

            localStorage.setItem(
                `participant_${publicId}`,
                JSON.stringify({
                    id: response.participant.id,
                    token: response.participant_token,
                }),
            );

            onJoined();
        } catch (err) {
            console.error(err);
            setError(
                'Could not join the event.',
            );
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
                        Choose the dates and times
                        when you're available.
                    </p>
                </div>

                <form
                    className="join-form"
                    onSubmit={handleSubmit}
                >
                    {/* Name */}
                    <div className="form-group">
                        <label htmlFor="name">
                            Your name
                        </label>

                        <input
                            id="name"
                            className="text-input"
                            type="text"
                            value={name}
                            onChange={(event) =>
                                setName(
                                    event.target.value,
                                )
                            }
                            placeholder="Enter your name"
                            autoComplete="name"
                        />
                    </div>

                    {/* Dates */}
                    <div className="form-group">
                        <div className="form-group-header">
                            <h3>
                                Available dates
                            </h3>

                            <span>
                                Select one or more
                            </span>
                        </div>

                        <div className="date-options">
                            {eventDates.map(
                                (eventDate) => (
                                    <label
                                        className={`date-option ${
                                            isDateSelected(
                                                eventDate.id,
                                            )
                                                ? 'selected'
                                                : ''
                                        }`}
                                        key={
                                            eventDate.id
                                        }
                                    >
                                        <input
                                            type="checkbox"
                                            checked={isDateSelected(
                                                eventDate.id,
                                            )}
                                            onChange={() =>
                                                toggleDate(
                                                    eventDate.id,
                                                )
                                            }
                                        />

                                        <span className="date-option-content">
                                            <span className="date-option-day">
                                                {new Date(
                                                    eventDate.date,
                                                ).toLocaleDateString(
                                                    undefined,
                                                    {
                                                        weekday:
                                                            'long',
                                                    },
                                                )}
                                            </span>

                                            <span className="date-option-date">
                                                {new Date(
                                                    eventDate.date,
                                                ).toLocaleDateString(
                                                    undefined,
                                                    {
                                                        year:
                                                            'numeric',
                                                        month:
                                                            'long',
                                                        day:
                                                            'numeric',
                                                    },
                                                )}
                                            </span>
                                        </span>
                                    </label>
                                ),
                            )}
                        </div>
                    </div>

                    {/* Availability */}
                    {eventDates.map(
                        (eventDate) => {
                            const slots =
                                getSlotsForDate(
                                    eventDate.id,
                                );

                            if (
                                slots.length ===
                                0
                            ) {
                                return null;
                            }

                            return (
                                <div
                                    className="availability-editor"
                                    key={
                                        eventDate.id
                                    }
                                >
                                    <div className="availability-editor-header">
                                        <div>
                                            <h3>
                                                {new Date(
                                                    eventDate.date,
                                                ).toLocaleDateString(
                                                    undefined,
                                                    {
                                                        weekday:
                                                            'long',
                                                        year:
                                                            'numeric',
                                                        month:
                                                            'long',
                                                        day:
                                                            'numeric',
                                                    },
                                                )}
                                            </h3>

                                            <p>
                                                When are
                                                you
                                                available?
                                            </p>
                                        </div>
                                    </div>

                                    <div className="time-slots">
                                        {slots.map(
                                            ({
                                                slot,
                                                index,
                                            }) => (
                                                <div
                                                    className="time-slot-row"
                                                    key={
                                                        index
                                                    }
                                                >
                                                    <input
                                                        className="time-input"
                                                        type="time"
                                                        value={
                                                            slot.start_time
                                                        }
                                                        onChange={(
                                                            event,
                                                        ) =>
                                                            updateAvailability(
                                                                index,
                                                                'start_time',
                                                                event
                                                                    .target
                                                                    .value,
                                                            )
                                                        }
                                                    />

                                                    <span className="time-separator">
                                                        to
                                                    </span>

                                                    <input
                                                        className="time-input"
                                                        type="time"
                                                        value={
                                                            slot.end_time
                                                        }
                                                        onChange={(
                                                            event,
                                                        ) =>
                                                            updateAvailability(
                                                                index,
                                                                'end_time',
                                                                event
                                                                    .target
                                                                    .value,
                                                            )
                                                        }
                                                    />

                                                    {slots.length >
                                                        1 && (
                                                        <button
                                                            className="remove-button"
                                                            type="button"
                                                            onClick={() =>
                                                                removeAvailability(
                                                                    index,
                                                                )
                                                            }
                                                        >
                                                            Remove
                                                        </button>
                                                    )}
                                                </div>
                                            ),
                                        )}
                                    </div>

                                    <button
                                        className="secondary-button"
                                        type="button"
                                        onClick={() =>
                                            addAvailability(
                                                eventDate.id,
                                            )
                                        }
                                    >
                                        + Add another time
                                    </button>
                                </div>
                            );
                        },
                    )}

                    {error && (
                        <p className="form-error">
                            {error}
                        </p>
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
        </section>
    );
}

export default JoinEventForm;