import type { Event } from '../types/scheduler';
import {
  combineDateAndTime,
  getEndOfDay,
} from './date';
import { getEventDisplayStatus } from './eventStatus';

function getEventSortTime(event: Event): number {
  if (
    event.status === 'finalized' &&
    event.finalized_event_date_id &&
    event.finalized_start_time
  ) {
    const eventDate = event.event_dates.find(
      (date) => date.id === event.finalized_event_date_id,
    );

    if (eventDate) {
      return combineDateAndTime(
        eventDate.date,
        event.finalized_start_time,
      ).getTime();
    }
  }

  const eventDates = event.event_dates
    .map((eventDate) =>
      getEndOfDay(eventDate.date).getTime(),
    )
    .sort((a, b) => a - b);

  return eventDates[0] ?? Infinity;
}

function getEventEndTime(event: Event): number {
  if (
    event.status === 'finalized' &&
    event.finalized_event_date_id &&
    event.finalized_end_time
  ) {
    const eventDate = event.event_dates.find(
      (date) => date.id === event.finalized_event_date_id,
    );

    if (eventDate) {
      return combineDateAndTime(
        eventDate.date,
        event.finalized_end_time,
      ).getTime();
    }
  }

  return getEventSortTime(event);
}

const statusOrder = {
  ongoing: 0,
  upcoming: 1,
  planning: 2,
  past: 3,
};

export function sortEvents(events: Event[]): Event[] {
  return [...events].sort((a, b) => {
    const statusA = getEventDisplayStatus(a);
    const statusB = getEventDisplayStatus(b);

    const statusDifference =
      statusOrder[statusA] - statusOrder[statusB];

    if (statusDifference !== 0) {
      return statusDifference;
    }

    if (
      statusA === 'ongoing' ||
      statusA === 'upcoming' ||
      statusA === 'planning'
    ) {
      return getEventSortTime(a) - getEventSortTime(b);
    }

    return getEventEndTime(b) - getEventEndTime(a);
  });
}