import { useState } from 'react';
import { joinEvent } from '../api/schedulerApi';

interface AvailabilitySlot {
    start_time: string;
    end_time: string;
}

interface JoinEventFormProps {
    publicId: string;
    onJoined: () => void;
}

function JoinEventForm ({
    publicId,
    onJoined,
}: JoinEventFormProps) {
    const [name, setName] = useState('');

    const [availability, setAvailability] = useState<AvailabilitySlot[]>([
        {
            start_time: '',
            end_time: '',
        },
    ]);

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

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

    function addAvailability() {
        setAvailability((current) => [
            ...current,
            {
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

    async function handleSubmit(
        event: React.SubmitEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        setError(null);

        if (!name.trim()) {
            setError('Please enter your name.');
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

            const response = await joinEvent(publicId, {
                name: name.trim(),
                availability,
            });

            localStorage.setItem(
                `participant_${publicId}`,
                JSON.stringify({
                    id: response.participant.id,
                    token: response.participant_token,
                })
            );

            onJoined();
        } catch (err) {
            console.error(err);
            setError('Could not join the event.');
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <section>
            <h2>Join this event</h2>

            <form onSubmit={handleSubmit}>
                <div>
                    <label htmlFor="name">
                        Your name
                    </label>
                    
                    <input 
                        id="name"
                        type="text"
                        value={name}
                        onChange={(event) =>
                            setName(event.target.value)
                        }
                        placeholder="Enter your name"
                    />
                </div>

                <h3>Availability times</h3>

                {availability.map((slot, index) => (
                    <div key={index}>
                        <input
                            type="time"
                            value={slot.start_time}
                            onChange={(event) =>
                                updateAvailability(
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
                                updateAvailability(
                                    index,
                                    'end_time',
                                    event.target.value,
                                )
                            }
                        />

                        {availability.length > 1 && (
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
                    onClick={addAvailability}
                >
                    + Add another time
                </button>

                {error && (
                    <p>{error}</p>
                )}

                <button
                    type="submit"
                    disabled={submitting}
                >
                    {submitting
                        ? 'Joining...'
                        : 'Join Event'}
                </button>
            </form>
        </section>
    );
}

export default JoinEventForm;