<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\Participant;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ParticipantController extends Controller
{
    // Data Store on participants availability info
    public function store(Request $request, string $publicId): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],

            'availability' => ['required', 'array', 'min:1'],
            'availability.*.event_date_id' => ['required', 'integer'],
            'availability.*.start_time' => ['required', 'date_format:H:i'],
            'availability.*.end_time' => ['required', 'date_format:H:i'],
        ]);

        foreach ($validated['availability'] as $slot) {
            if ($slot['start_time'] >= $slot['end_time']) {
                return response()->json([
                    'message' => 'End time must be later than start time.',
                ], 422);
            }
        }

        $event = Event::where('public_id', $publicId)->firstOrFail();

        $eventDateIds = $event->eventDates()
            ->pluck('id')
            ->toArray();

        foreach ($validated['availability'] as $slot) {
            if (!in_array($slot['event_date_id'], $eventDateIds, true)) {
                return response()->json([
                    'message' => 'Invalid event date.',
                ], 422);
            }
        }

        $participant = DB::transaction(function () use ($event, $validated) {

            $participant = $event->participants()->create([
                'name' => $validated['name'],
                'participant_token' => Str::random(64),
            ]);

            foreach ($validated['availability'] as $slot) {
                $participant->availabilitySlots()->create([
                    'event_date_id' => $slot['event_date_id'],
                    'start_time' => $slot['start_time'],
                    'end_time' => $slot['end_time'],
                ]);
            }

            return $participant;
        });

        $participant->load('availabilitySlots.eventDate');

        return response()->json([
            'message' => 'Joined event successfully.',
            'participant' => $participant,
            'participant_token' => $participant->participant_token,
        ], 201);
    }

    // Data Update on participants that already input their info
    public function updateAvailability(
        Request $request,
        int $participant
    ): JsonResponse {
        $validated = $request->validate([
            'participant_token' => ['required', 'string'],

            'availability' => ['required', 'array', 'min:1'],
            'availability.*.event_date_id' => ['required', 'integer'],
            'availability.*.start_time' => ['required', 'date_format:H:i'],
            'availability.*.end_time' => ['required', 'date_format:H:i'],
        ]);

        foreach ($validated['availability'] as $slot) {
            if ($slot['start_time'] >= $slot['end_time']) {
                return response()->json([
                    'message' => 'End time must be later than start time.',
                ], 422);
            }
        }

        $participantModel = Participant::findOrFail($participant);

        $eventDateIds = $participantModel->event->eventDates()
            ->pluck('id')
            ->toArray();
        
        foreach ($validated['availability'] as $slot) {
            if (!in_array($slot['event_date_id'], $eventDateIds, true)) {
                return response()->json([
                    'message' => 'Invalid event date.',
                ], 422);
            }
        }

        if (
            !hash_equals(
                $participantModel->participant_token,
                $validated['participant_token']
            )
        ) {
            return response()->json([
                'message' => 'Unauthorized.',
            ], 403);
        }

        DB::transaction(function () use ($participantModel, $validated) {

            $participantModel->availabilitySlots()->delete();

            foreach ($validated['availability'] as $slot) {
                $participantModel->availabilitySlots()->create([
                    'event_date_id' => $slot['event_date_id'],
                    'start_time' => $slot['start_time'],
                    'end_time' => $slot['end_time'],
                ]);
            }
        });

        $participantModel->load('availabilitySlots.eventDate');

        return response()->json([
            'message' => 'Availability updated successfully',
            'participant' => $participantModel,
        ]);
    }
}
