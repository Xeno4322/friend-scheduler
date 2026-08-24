import type { Event } from '../types/scheduler';
import {
    findBestAvailability,
    type AvailabilityResult,
} from '../utils/availability';
import { formatEventDate } from '../utils/date';

interface AvailabilitySummaryProps {
    event: Event;
    canFinalize: boolean;
    onFinalize: (result: AvailabilityResult) => void;
}

interface AvailabilityResultCardProps {
    result: AvailabilityResult;
    rank: number;
    participantCount: number;
    canFinalize: boolean;
    onFinalize: (result: AvailabilityResult) => void;
}

function AvailabilitySummary({
    event,
    canFinalize,
    onFinalize,
}: AvailabilitySummaryProps) {
    const results = findBestAvailability(event);

    if (results.length === 0) {
        return (
            <section className="availability-summary">
                <div className="section-heading">
                    <div>
                        <p className="eyebrow">
                            Best available times
                        </p>

                        <h2>
                            No suitable time found
                        </h2>
                    </div>
                </div>

                <p>
                    The event creator does not
                    currently have any available
                    time.
                </p>
            </section>
        );
    }

    const perfectMatch =
        results[0].participantCount ===
        event.participants.length;

    return (
        <section className="availability-summary">
            <div className="section-heading">
                <div>
                    <p className="eyebrow">
                        Best available times
                    </p>

                    <h2>
                        {perfectMatch
                            ? 'Everyone can attend'
                            : 'Best alternatives'}
                    </h2>
                </div>
            </div>

            <div className="availability-results">
                {results.map((result, index) => (
                    <AvailabilityResultCard
                        key={`${result.eventDate.id}-${result.startTime}-${result.endTime}`}
                        result={result}
                        rank={index + 1}
                        participantCount={
                            event.participants.length
                        }
                        canFinalize={canFinalize}
                        onFinalize={onFinalize}
                    />
                ))}
            </div>
        </section>
    );
}

function AvailabilityResultCard({
    result,
    rank,
    participantCount,
    canFinalize,
    onFinalize,
}: AvailabilityResultCardProps) {
    return (
        <article className="availability-result">
            <div className="availability-result-header">
                <h3>
                    {rank}.{' '}

                    {formatEventDate(
                        result.eventDate.date,
                        {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                        },
                    )}
                </h3>

                <span className="time-slot">
                    {result.startTime} – {result.endTime}
                </span>
            </div>

            <div className="availability-people">
                <div>
                    <strong>Available</strong>

                    <p>
                        {result.participantCount}/
                        {participantCount} participants
                    </p>

                    <ul>
                        {result.availableParticipants.map(
                            (name) => (
                                <li key={name}>
                                    ✓ {name}
                                </li>
                            ),
                        )}
                    </ul>
                </div>

                {result.unavailableParticipants
                    .length > 0 && (
                    <div>
                        <strong>
                            Can't make it
                        </strong>

                        <ul>
                            {result.unavailableParticipants.map(
                                (name) => (
                                    <li key={name}>
                                        ✕ {name} can't join
                                    </li>
                                ),
                            )}
                        </ul>
                    </div>
                )}
            </div>

            {canFinalize && (
                <button
                    type="button"
                    className="primary-button"
                    onClick={() =>
                        onFinalize(result)
                    }
                >
                    Finalize this time
                </button>
            )}
        </article>
    );
}

export default AvailabilitySummary;