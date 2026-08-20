export interface AvailabilitySlot {
    id: number;
    participant_id: number;
    start_time: string,
    end_time: string,
    created_at: string;
    updated_at: string;
}

export interface Participant {
    id: number;
    event_id: number,
    name: string,
    created_at: string;
    updated_at: string;
    availability_slots: AvailabilitySlot[];
}

export interface Event {
    id: number;
    public_id: string;
    name: string;
    date: string;
    creator_name: string;
    created_at: string;
    updated_at: string;
    participants: Participant[];
}

export interface EventResponses {
    event: Event;
}

export interface JoinEventResponse {
    message: string;
    participant: Participant;
    participant_token: string;
}