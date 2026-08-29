import type {
  Event,
  EventResponse,
  EventsResponse,
  JoinEventResponse,
} from '../types/scheduler';

const API_URL =
  import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

export interface CreateEventAvailability {
  start_time: string;
  end_time: string;
}

export interface CreateEventDate {
  date: string;
  availability: CreateEventAvailability[];
}

export interface CreateEventData {
  name: string;
  creator_name: string;
  dates: CreateEventDate[];
}

export interface CreateEventResponse {
  message: string;
  event: Event;
  participant_id: number;
  participant_token: string;
  creator_token: string;
}

export interface AvailabilitySlotData {
  event_date_id: number;
  start_time: string;
  end_time: string;
}

export interface JoinEventData {
  name: string;
  availability: AvailabilitySlotData[];
}

export interface UpdateAvailabilityData {
  participant_token: string;
  availability: AvailabilitySlotData[];
}

export interface FinalizeEventData {
  creator_token: string;
  event_date_id: number;
  start_time: string;
  end_time: string;
}

export interface UnfinalizeEventData {
  creator_token: string;
}

export async function getEvents(): Promise<EventsResponse> {
  const response = await fetch(`${API_URL}/events`);

  if (!response.ok) {
    throw new Error('Failed to fetch events.');
  }

  return response.json();
}

export async function getEvent(
  publicId: string,
): Promise<EventResponse> {
  const response = await fetch(
    `${API_URL}/events/${publicId}`,
  );

  if (!response.ok) {
    throw new Error('Failed to fetch event.');
  }

  return response.json();
}

export async function createEvent(
  data: CreateEventData,
): Promise<CreateEventResponse> {
  const response = await fetch(`${API_URL}/events`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to create event.');
  }

  return response.json();
}

export async function joinEvent(
  publicId: string,
  data: JoinEventData,
): Promise<JoinEventResponse> {
  const response = await fetch(
    `${API_URL}/events/${publicId}/participants`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(data),
    },
  );

  if (!response.ok) {
    throw new Error('Failed to join event.');
  }

  return response.json();
}

export async function updateAvailability(
  participantId: number,
  data: UpdateAvailabilityData,
): Promise<void> {
  const response = await fetch(
    `${API_URL}/participants/${participantId}/availability`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(data),
    },
  );

  if (!response.ok) {
    throw new Error('Failed to update availability.');
  }
}

export async function finalizeEvent(
  publicId: string,
  data: FinalizeEventData,
): Promise<EventResponse> {
  const response = await fetch(
    `${API_URL}/events/${publicId}/finalize`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(data),
    },
  );

  if (!response.ok) {
    throw new Error('Failed to finalize event.');
  }

  return response.json();
}

export async function unfinalizeEvent(
  publicId: string,
  data: UnfinalizeEventData,
): Promise<EventResponse> {
  const response = await fetch(
    `${API_URL}/events/${publicId}/unfinalize`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(data),
    },
  );

  if (!response.ok) {
    throw new Error('Failed to unfinalize event.');
  }

  return response.json();
}