import type {
    AvailabilitySlot,
    Event,
    EventDate,
} from '../types/scheduler';

export interface AvailabilityResult {
    eventDate: EventDate;
    startTime: string;
    endTime: string;
    availableParticipants: string[];
    unavailableParticipants: string[];
    participantCount: number;
}

interface TimeSegment {
    startTime: number;
    endTime: number;
    availableParticipants: string[];
    unavailableParticipants: string[];
}

function timeToMinutes(time: string): number {
    const [hours, minutes] = time
        .slice(0, 5)
        .split(':')
        .map(Number);

    return hours * 60 + minutes;
}

function minutesToTime(minutes: number): string {
    const hours = Math.floor(minutes / 60)
        .toString()
        .padStart(2, '0');

    const remainingMinutes = (minutes % 60)
        .toString()
        .padStart(2, '0');

    return `${hours}:${remainingMinutes}`;
}

function isAvailableForPeriod(
    slots: AvailabilitySlot[],
    startTime: number,
    endTime: number,
): boolean {
    return slots.some((slot) => {
        const slotStart = timeToMinutes(slot.start_time);
        const slotEnd = timeToMinutes(slot.end_time);

        return (
            slotStart <= startTime &&
            slotEnd >= endTime
        );
    });
}

function haveSameParticipants(
    first: string[],
    second: string[],
): boolean {
    if (first.length !== second.length) {
        return false;
    }

    const firstSet = new Set(first);
    const secondSet = new Set(second);

    if (firstSet.size !== secondSet.size) {
        return false;
    }

    return first.every((name) =>
        secondSet.has(name),
    );
}

function getSegmentsForDate(
    event: Event,
    eventDate: EventDate,
): TimeSegment[] {
    if (event.participants.length === 0) {
        return [];
    }

    /*
     * The creator is the first participant created
     * when the event is created.
     *
     * The creator must always be available.
     */
    const creator = event.participants[0];

    if (!creator) {
        return [];
    }

    const creatorSlots =
        creator.availability_slots.filter(
            (slot) =>
                slot.event_date_id === eventDate.id,
        );

    if (creatorSlots.length === 0) {
        return [];
    }

    const slots = event.participants.flatMap(
        (participant) =>
            participant.availability_slots.filter(
                (slot) =>
                    slot.event_date_id === eventDate.id,
            ),
    );

    const timePoints = new Set<number>();

    slots.forEach((slot) => {
        timePoints.add(
            timeToMinutes(slot.start_time),
        );

        timePoints.add(
            timeToMinutes(slot.end_time),
        );
    });

    const sortedTimePoints = Array.from(timePoints)
        .sort((a, b) => a - b);

    const segments: TimeSegment[] = [];

    for (
        let i = 0;
        i < sortedTimePoints.length - 1;
        i++
    ) {
        const startTime = sortedTimePoints[i];
        const endTime = sortedTimePoints[i + 1];

        /*
         * Ignore periods where the creator cannot attend.
         */
        if (
            !isAvailableForPeriod(
                creatorSlots,
                startTime,
                endTime,
            )
        ) {
            continue;
        }

        const availableParticipants =
            event.participants.filter(
                (participant) =>
                    isAvailableForPeriod(
                        participant.availability_slots.filter(
                            (slot) =>
                                slot.event_date_id ===
                                eventDate.id,
                        ),
                        startTime,
                        endTime,
                    ),
            );

        const unavailableParticipants =
            event.participants.filter(
                (participant) =>
                    !availableParticipants.some(
                        (available) =>
                            available.id ===
                            participant.id,
                    ),
            );

        segments.push({
            startTime,
            endTime,
            availableParticipants:
                availableParticipants.map(
                    (participant) =>
                        participant.name,
                ),
            unavailableParticipants:
                unavailableParticipants.map(
                    (participant) =>
                        participant.name,
                ),
        });
    }

    /*
     * Merge adjacent periods when exactly the same
     * participants are available in both periods.
     */
    const mergedSegments: TimeSegment[] = [];

    for (const segment of segments) {
        const previous =
            mergedSegments[
                mergedSegments.length - 1
            ];

        if (
            previous &&
            previous.endTime === segment.startTime &&
            haveSameParticipants(
                previous.availableParticipants,
                segment.availableParticipants,
            )
        ) {
            previous.endTime = segment.endTime;
            continue;
        }

        mergedSegments.push({
            ...segment,
            availableParticipants: [
                ...segment.availableParticipants,
            ],
            unavailableParticipants: [
                ...segment.unavailableParticipants,
            ],
        });
    }

    return mergedSegments;
}

function toAvailabilityResult(
    eventDate: EventDate,
    segment: TimeSegment,
): AvailabilityResult {
    return {
        eventDate,
        startTime: minutesToTime(
            segment.startTime,
        ),
        endTime: minutesToTime(
            segment.endTime,
        ),
        availableParticipants:
            segment.availableParticipants,
        unavailableParticipants:
            segment.unavailableParticipants,
        participantCount:
            segment.availableParticipants.length,
    };
}

export function findBestAvailability(
    event: Event,
): AvailabilityResult[] {
    const allResults = event.event_dates.flatMap(
        (eventDate) =>
            getSegmentsForDate(
                event,
                eventDate,
            ).map((segment) =>
                toAvailabilityResult(
                    eventDate,
                    segment,
                ),
            ),
    );

    if (allResults.length === 0) {
        return [];
    }

    /*
     * Only show periods with the highest possible
     * number of available participants.
     *
     * Example:
     *
     * 4/5
     * 4/5
     * 3/5
     * 2/5
     * 2/5
     *
     * becomes:
     *
     * 4/5
     * 4/5
     */
    const highestParticipantCount = Math.max(
        ...allResults.map(
            (result) => result.participantCount,
        ),
    );

    return allResults
        .filter(
            (result) =>
                result.participantCount ===
                highestParticipantCount,
        )
        .sort((a, b) => {
            const dateDifference =
                new Date(
                    a.eventDate.date,
                ).getTime() -
                new Date(
                    b.eventDate.date,
                ).getTime();

            if (dateDifference !== 0) {
                return dateDifference;
            }

            return (
                timeToMinutes(a.startTime) -
                timeToMinutes(b.startTime)
            );
        });
}