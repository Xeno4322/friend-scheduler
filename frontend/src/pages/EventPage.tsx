import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import {
    finalizeEvent,
    getEvent,
    unfinalizeEvent,
} from '../api/schedulerApi';

import AvailabilitySummary from '../components/AvailabilitySummary';
import EditAvailabilityForm from '../components/EditAvailabilityForm';
import EventHeader from '../components/EventHeader';
import JoinEventForm from '../components/JoinEventForm';
import ParticipantList from '../components/ParticipantList';

import type { Event } from '../types/scheduler';

import type { AvailabilityResult } from '../utils/availability';
import { formatEventDate } from '../utils/date';
import { getEventTemporalStatus } from '../utils/eventStatus';

function EventPage() {
    const navigate = useNavigate();

    const { publicId } = useParams<{
        publicId: string;
    }>();

    const [event, setEvent] = useState<Event | null>(
        null,
    );
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(
        null,
    );

    const [myParticipantId, setMyParticipantId] =
        useState<number | null>(null);

    const [myParticipantToken, setMyParticipantToken] =
        useState<string | null>(null);

    const [creatorToken, setCreatorToken] =
        useState<string | null>(null);

    const [isEditing, setIsEditing] = useState(false);
    const [shareMessage, setShareMessage] =
        useState<string | null>(null);

    useEffect(() => {
        if (!publicId) {
            setError('Event ID is missing.');
            setLoading(false);
            return;
        }

        const eventId = publicId;

        async function loadEvent() {
            try {
                const data = await getEvent(eventId);
                setEvent(data.event);
            } catch (error) {
                console.error(error);
                setError('Could not load event.');
            } finally {
                setLoading(false);
            }
        }

        loadEvent();
    }, [publicId]);

    useEffect(() => {
        if (!publicId) {
            return;
        }

        const savedParticipant = localStorage.getItem(
            `participant_${publicId}`,
        );

        if (!savedParticipant) {
            return;
        }

        try {
            const parsed = JSON.parse(savedParticipant);

            setMyParticipantId(parsed.id);
            setMyParticipantToken(parsed.token);
        } catch (error) {
            console.error(
                'Invalid participant data:',
                error,
            );

            localStorage.removeItem(
                `participant_${publicId}`,
            );
        }
    }, [publicId]);

    useEffect(() => {
        if (!publicId) {
            return;
        }

        const savedCreatorToken = localStorage.getItem(
            `creator_${publicId}`,
        );

        if (savedCreatorToken) {
            setCreatorToken(savedCreatorToken);
        }
    }, [publicId]);

    async function refreshEvent() {
        if (!publicId) {
            return;
        }

        try {
            const data = await getEvent(publicId);
            setEvent(data.event);
        } catch (error) {
            console.error(error);
            setError('Could not refresh event.');
        }
    }

    async function handleShare() {
        const shareUrl = window.location.href;

        try {
            if (navigator.share) {
                await navigator.share({
                    title:
                        event?.name ??
                        'Friend Scheduler Event',
                    text:
                        'Join this event on Friend Scheduler.',
                    url: shareUrl,
                });

                return;
            }

            await navigator.clipboard.writeText(shareUrl);

            setShareMessage('Link copied!');

            window.setTimeout(() => {
                setShareMessage(null);
            }, 2000);
        } catch (error) {
            if (
                error instanceof DOMException &&
                error.name === 'AbortError'
            ) {
                return;
            }

            console.error(
                'Could not share event:',
                error,
            );

            setShareMessage(
                'Could not share the event.',
            );
        }
    }

    async function handleFinalize(
        result: AvailabilityResult,
    ) {
        if (!publicId || !creatorToken) {
            return;
        }

        try {
            await finalizeEvent(publicId, {
                creator_token: creatorToken,
                event_date_id: result.eventDate.id,
                start_time: result.startTime,
                end_time: result.endTime,
            });

            await refreshEvent();
        } catch (error) {
            console.error(error);
            setError('Could not finalize event.');
        }
    }

    async function handleUnfinalize() {
        if (!publicId || !creatorToken) {
            return;
        }

        try {
            await unfinalizeEvent(publicId, {
                creator_token: creatorToken,
            });

            await refreshEvent();
        } catch (error) {
            console.error(error);
            setError('Could not unfinalize event.');
        }
    }

    if (loading) {
        return (
            <main className="page">
                <div className="loading-card">
                    <p>Loading event...</p>
                </div>
            </main>
        );
    }

    if (error) {
        return (
            <main className="page">
                <div className="error-card">
                    <h1>Something went wrong</h1>
                    <p>{error}</p>
                </div>
            </main>
        );
    }

    if (!event) {
        return (
            <main className="page">
                <div className="error-card">
                    <h1>Event not found</h1>
                    <p>
                        This event may no longer exist.
                    </p>
                </div>
            </main>
        );
    }

    if (!publicId) {
        return (
            <main className="page">
                <div className="error-card">
                    <h1>Event ID is missing</h1>
                </div>
            </main>
        );
    }

    const myParticipant = event.participants.find(
        (participant) =>
            participant.id === myParticipantId,
    );

    const temporalStatus =
        getEventTemporalStatus(event);

    const finalizedEventDate =
        event.finalized_event_date_id
            ? event.event_dates.find(
                  (eventDate) =>
                      eventDate.id ===
                      event.finalized_event_date_id,
              )
            : null;

    return (
        <main className="page">
            <div className="event-container">
                <EventHeader
                    event={event}
                    shareMessage={shareMessage}
                    onShare={handleShare}
                />

                <button
                    type="button"
                    className="secondary-button event-home-button"
                    onClick={() => navigate('/')}
                >
                    Back to Home
                </button>

                {event.status === 'planning' && (
                    <AvailabilitySummary
                        event={event}
                        canFinalize={creatorToken !== null}
                        onFinalize={handleFinalize}
                    />
                )}

                {event.status === 'finalized' &&
                    temporalStatus &&
                    finalizedEventDate && (
                        <section className="finalized-schedule">
                            <p className="eyebrow">
                                Event status
                            </p>

                            <h2>
                                {temporalStatus ===
                                    'upcoming' &&
                                    'Upcoming'}

                                {temporalStatus ===
                                    'ongoing' &&
                                    'Ongoing'}

                                {temporalStatus ===
                                    'past' &&
                                    'Past'}
                            </h2>

                            <p>
                                {formatEventDate(
                                    finalizedEventDate.date,
                                    {
                                        weekday: 'long',
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric',
                                    },
                                )}
                            </p>

                            <p>
                                {event.finalized_start_time?.slice(
                                    0,
                                    5,
                                )}{' '}
                                –{' '}
                                {event.finalized_end_time?.slice(
                                    0,
                                    5,
                                )}
                            </p>

                            {creatorToken &&
                                temporalStatus === 'upcoming' && (
                                    <button
                                        type="button"
                                        className="secondary-button"
                                        onClick={
                                            handleUnfinalize
                                        }
                                    >
                                        Unfinalize Event
                                    </button>
                                )}
                        </section>
                    )}

                <ParticipantList
                    event={event}
                    myParticipantId={myParticipantId}
                />

                <section className="action-section">
                    {event.status === 'finalized' ? (
                        <div className="participating-card">
                            <div>
                                <p className="eyebrow">
                                    Event finalized
                                </p>

                                <h2>
                                    This event has been
                                    finalized.
                                </h2>

                                <p>
                                    The schedule can no
                                    longer be changed.
                                    Please contact the
                                    event handler if you
                                    need to make a change.
                                </p>
                            </div>
                        </div>
                    ) : myParticipantId === null ? (
                        <JoinEventForm
                            publicId={publicId}
                            eventDates={
                                event.event_dates
                            }
                            onJoined={refreshEvent}
                        />
                    ) : isEditing &&
                      myParticipantToken ? (
                        <EditAvailabilityForm
                            participantId={
                                myParticipantId
                            }
                            participantToken={
                                myParticipantToken
                            }
                            eventDates={
                                event.event_dates
                            }
                            initialAvailability={
                                myParticipant
                                    ?.availability_slots ??
                                []
                            }
                            onUpdated={refreshEvent}
                            onCancel={() =>
                                setIsEditing(false)
                            }
                        />
                    ) : (
                        <div className="participating-card">
                            <div>
                                <p className="eyebrow">
                                    You're in!
                                </p>

                                <h2>
                                    You're participating
                                </h2>

                                <p>
                                    Your availability has
                                    been saved.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="primary-button"
                                onClick={() =>
                                    setIsEditing(true)
                                }
                            >
                                Edit My Availability
                            </button>
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}

export default EventPage;