import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createEvent } from '../api/schedulerApi';

interface AvailabilitySlot {
    start_time: string;
    end_time: string;
}

interface EventDateForm {
    date: string;
    availability: AvailabilitySlot[];
}

function CreateEventForm() {
    const navigate = useNavigate();
    
    const [name, setName] = useState('');
    const [creatorName, setCreatorName] = useState('');

    const [dates, setDates] = useState<EventDateForm[]>([
        {
            date: '',
            availability: [
                {
                    start_time: '',
                    end_time: '',
                },
            ],
        },
    ]);

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    function updateDate(
        index: number,
        value: string,
    ) {
        setDates((current) =>
            current.map((eventDate, i) =>
                i === index
                    ? {
                        ...eventDate,
                        date: value,
                    }
                    : eventDate,
            ),
        );
    }

    function addDate() {
        setDates((current) => [
            ...current,
            {
                date: '',
                availability: [
                    {
                        start_time: '',
                        end_time: '',
                    },
                ],
            },
        ]);
    }

    function removeDate(index: number) {
        setDates((current) =>
            current.filter((_, i) => i !== index),
        );
    }

    function updateAvailability(
        dateIndex: number,
        slotIndex: number,
        field: keyof AvailabilitySlot,
        value: string,
    ) {
        setDates((current) =>
            current.map((eventDate, i) =>
                i === dateIndex
                    ? {
                        ...eventDate,
                        availability:
                            eventDate.availability.map(
                                (slot, j) =>
                                    j === slotIndex
                                        ? {
                                            ...slot,
                                            [field]: value,
                                        }
                                        : slot,
                            ),
                    }
                    : eventDate,
            ),
        );
    }

    function addAvailability(dateIndex: number) {
        setDates((current) =>
            current.map((eventDate, i) =>
                i === dateIndex
                    ? {
                        ...eventDate,
                        availability: [
                            ...eventDate.availability,
                            {
                                start_time: '',
                                end_time: '',
                            },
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
            current.map((eventDate, i) =>
                i === dateIndex
                    ? {
                        ...eventDate,
                        availability:
                            eventDate.availability.filter(
                                (_, j) => j !== slotIndex,
                            ),
                    }
                    : eventDate,
            ),
        );
    }

    async function handleSubmit(
        event: React.SubmitEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        setError(null);

        if (!name.trim()) {
            setError('Please enter an event name.');
            return;
        }

        if (!creatorName.trim()) {
            setError('Please enter your name.');
            return;
        }

        const hasEmptyDate = dates.some(
            (eventDate) => !eventDate.date,
        );

        if (hasEmptyDate) {
            setError('Please select a date for every event date.');
            return;
        }

        const hasDuplicateDate =
            new Set(dates.map((eventDate) => eventDate.date)).size !==
            dates.length;

        if (hasDuplicateDate) {
            setError('Each event date must be different.');
            return;
        }

        const hasEmptySlot = dates.some((eventDate) =>
            eventDate.availability.some(
                (slot) =>
                    !slot.start_time ||
                    !slot.end_time,
            ),
        );

        if (hasEmptySlot) {
            setError(
                'Please complete all availability times.',
            );
            return;
        }

        const hasInvalidSlot = dates.some((eventDate) =>
            eventDate.availability.some(
                (slot) =>
                    slot.start_time >= slot.end_time,
            ),
        );

        if (hasInvalidSlot) {
            setError(
                'End time must be later than start time.',
            );
            return;
        }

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

            navigate(`/event/${result.event.public_id}`);
        } catch (err) {
            console.error(err);
            setError('Could not create the event.');
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <section>
            <h2>Create Event</h2>

            <form onSubmit={handleSubmit}>
                <div>
                    <label htmlFor="name">
                        Event name
                    </label>

                    <input
                        id="name"
                        type="text"
                        value={name}
                        onChange={(event) =>
                            setName(event.target.value)
                        }
                        placeholder="Enter event name"
                    />
                </div>

                <div>
                    <label htmlFor="creator-name">
                        Your name
                    </label>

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
                        <h4>
                            Date {dateIndex + 1}
                        </h4>

                        <input
                            type="date"
                            value={eventDate.date}
                            onChange={(event) =>
                                updateDate(
                                    dateIndex,
                                    event.target.value,
                                )
                            }
                        />

                        {dates.length > 1 && (
                            <button
                                type="button"
                                onClick={() =>
                                    removeDate(dateIndex)
                                }
                            >
                                Remove Date
                            </button>
                        )}

                        <h4>Availability</h4>

                        {eventDate.availability.map(
                            (slot, slotIndex) => (
                                <div key={slotIndex}>
                                    <input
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

                                    <span> - </span>

                                    <input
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

                                    {eventDate.availability
                                        .length > 1 && (
                                        <button
                                            type="button"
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
                            onClick={() =>
                                addAvailability(dateIndex)
                            }
                        >
                            + Add another time
                        </button>
                    </div>
                ))}

                <button
                    type="button"
                    onClick={addDate}
                >
                    + Add another date
                </button>

                {error && (
                    <p>{error}</p>
                )}

                <button
                    type="submit"
                    disabled={submitting}
                >
                    {submitting
                        ? 'Creating...'
                        : 'Create Event'}
                </button>
            </form>
        </section>
    );
}

export default CreateEventForm;