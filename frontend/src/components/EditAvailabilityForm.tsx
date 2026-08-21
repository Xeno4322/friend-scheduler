import { useState } from 'react';
import { updateAvailability  } from '../api/schedulerApi';
import type { EventDate } from '../types/scheduler';

interface AvailabilitySlot {
    event_date_id: number;
    start_time: string;
    end_time: string;
}

interface EditAvailabilityFormProps {
    participantId: number;
    participantToken: string;
    eventDates: EventDate[];
    initialAvailability: AvailabilitySlot[];
    onUpdated: () => void;
    onCancel: () => void;
}

function EditAvailabilityForm({
    participantId,
    participantToken,
    eventDates,
    initialAvailability,
    onUpdated,
    onCancel,
}: EditAvailabilityFormProps) {
    const [availability, setAvailability] = useState<AvailabilitySlot[]>(
        initialAvailability.map((slot) => ({
            event_date_id: slot.event_date_id,
            start_time: slot.start_time.slice(0, 5),
            end_time: slot.end_time.slice(0, 5),
        })),
    );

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
                    (slot) => slot.event_date_id !== eventDateId,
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

    function updateSlot(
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

    function addAvailability(eventDateId: number){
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

        if (availability.length === 0) {
            setError('Please select at least one date.');
            return;
        }

        const hasEmptySlot = availability.some(
            (slot) => !slot.start_time || !slot.end_time,
        );

        if (hasEmptySlot) {
            setError('Please complete all availability times.');
            return;
        }

        const hasInvalidSlot = availability.some(
            (slot) => slot.start_time >= slot.end_time,
        );

        if (hasInvalidSlot) {
            setError('End time must be later than start time.');
            return;
        }

        try {
            setSubmitting(true);

            await updateAvailability(participantId, {
                participant_token: participantToken,
                availability,
            });

            onUpdated();
        } catch (err) {
            console.error(err);
            setError('Could not update availability.');
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <section>
            <h2>Edit My Availability</h2>

            <form onSubmit={handleSubmit}>
                <h3>Which dates are you available?</h3>

                {eventDates.map((eventDate) => (
                    <div key={eventDate.id}>
                        <label>
                            <input
                                type="checkbox"
                                checked={isDateSelected(eventDate.id)}
                                onChange={() => toggleDate(eventDate.id)}
                            />

                            {' '}

                            {new Date(
                                eventDate.date,
                            ).toLocaleDateString(
                                undefined,
                                {
                                    weekday: 'long',
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric',
                                },
                            )}
                        </label>
                    </div>
                ))}

                {eventDates.map((eventDate) => {
                    const slots = getSlotsForDate(eventDate.id);

                    if (slots.length === 0) {
                        return null;
                    }

                    return (
                        <div key={eventDate.id}>
                            <h3>
                                {new Date(
                                    eventDate.date,
                                ).toLocaleDateString(
                                    undefined,
                                    {
                                        weekday: 'long',
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric',
                                    },
                                )}
                            </h3>

                            <h4>Availability times</h4>

                            {slots.map(({ slot, index }) => (
                                <div key={index}>
                                    <input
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

                                    <span> - </span>

                                    <input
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

                                    {slots.length > 1 &&(
                                        <button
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

                <div>
                    <button
                        type="submit"
                        disabled={submitting}
                    >
                        {submitting
                            ? 'Saving...'
                            : 'Save Changes'}
                    </button>

                    <button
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