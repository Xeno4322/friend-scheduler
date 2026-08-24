export interface EventDate {
  id: number;
  event_id: number;
  date: string;
  created_at: string;
  updated_at: string;
}

export interface AvailabilitySlot {
  id: number;
  participant_id: number;
  event_date_id: number;
  start_time: string;
  end_time: string;
  created_at: string;
  updated_at: string;
  event_date?: EventDate;
}

export interface Participant {
  id: number;
  event_id: number;
  name: string;
  created_at: string;
  updated_at: string;
  availability_slots: AvailabilitySlot[];
}

export type EventStatus =
  | 'planning'
  | 'finalized'
  | 'past';

export interface Event {
  id: number;
  public_id: string;
  name: string;
  date: string;
  creator_name: string;
  created_at: string;
  updated_at: string;
  event_dates: EventDate[];
  participants: Participant[];
  status: EventStatus;
  finalized_event_date_id: number | null;
  finalized_start_time: string | null;
  finalized_end_time: string | null;
  finalized_at: string | null;
}

export interface EventResponse {
  event: Event;
}

export interface EventsResponse {
  events: Event[];
}

export interface JoinEventResponse {
  message: string;
  participant: Participant;
  participant_token: string;
}