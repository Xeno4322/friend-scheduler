import type { Event } from '../types/scheduler';
import {
  combineDateAndTime,
  getEndOfDay,
} from './date';

export type EventTemporalStatus =
  | 'upcoming'
  | 'ongoing'
  | 'past';

function getFinalizedEventDate(
  event: Event,
) {
  return event.event_dates.find(
    (eventDate) =>
      eventDate.id === event.finalized_event_date_id,
  );
}

export function getEventTemporalStatus(
  event: Event,
  now: Date = new Date(),
): EventTemporalStatus | null {
  if (
    event.status !== 'finalized' ||
    !event.finalized_event_date_id ||
    !event.finalized_start_time ||
    !event.finalized_end_time
  ) {
    return null;
  }

  const eventDate = getFinalizedEventDate(event);

  if (!eventDate) {
    return null;
  }

  const start = combineDateAndTime(
    eventDate.date,
    event.finalized_start_time,
  );

  const end = combineDateAndTime(
    eventDate.date,
    event.finalized_end_time,
  );

  if (now < start) {
    return 'upcoming';
  }

  if (now < end) {
    return 'ongoing';
  }

  return 'past';
}

export type EventDisplayStatus =
  | 'planning'
  | 'upcoming'
  | 'ongoing'
  | 'past';

export function getEventDisplayStatus(
  event: Event,
  now: Date = new Date(),
): EventDisplayStatus {
  if (event.status === 'finalized') {
    return getEventTemporalStatus(event, now) ?? 'past';
  }

  const hasFutureDate = event.event_dates.some(
    (eventDate) =>
      getEndOfDay(eventDate.date) >= now,
  );

  return hasFutureDate ? 'planning' : 'past';
}