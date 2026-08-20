import { useState } from 'react';
import { updateAvailability  } from '../api/schedulerApi';

interface AvailabilitySlot {
    start_time: string;
    end_time: string;
}

interface EditAvailabilityFormProps {
    participantId: number;
    participantToken: string;
    initialAvailability: AvailabilitySlot[];
    onUpdated: () => void;
    onCancel: () => void;
}

function EditAvailabilityForm({
    participantId,
    participantToken,
    initialAvailability,
    onUpdated,
    onCancel,
}: EditAvailabilityFormProps) {
    const [availability, setAvailability] = useState<AvailabilitySlot[]>(
        initialAvailability.map((slot) => ({
            start_time: slot.start_time.slice(0, 5),
            end_time: slot.end_time.slice(0, 5),
        })),
    );

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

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

    function addAvailability(){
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
        event: React.SubmitEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        setError(null);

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
                <h3>Availability times</h3>

                {availability.map((slot, index) => (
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

                        {availability.length > 1 &&(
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