<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class EventController extends Controller
{
    public function index(): JsonResponse
    {
        $events = Event::query()
            ->with('eventDates')
            ->orderBy('date')
            ->get([
                'id',
                'public_id',
                'name',
                'date',
                'creator_name',
                'status',
                'finalized_event_date_id',
                'finalized_start_time',
                'finalized_end_time',
                'finalized_at',
                'created_at',
                'updated_at',
            ]);

        return response()->json([
            'events' => $events,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'creator_name' => ['required', 'string', 'max:255'],

            'dates' => ['required', 'array', 'min:1'],
            'dates.*.date' => ['required', 'date'],

            'dates.*.availability' => [
                'required',
                'array',
                'min:1',
            ],

            'dates.*.availability.*.start_time' => [
                'required',
                'date_format:H:i',
            ],

            'dates.*.availability.*.end_time' => [
                'required',
                'date_format:H:i',
            ],
        ]);

        $result = DB::transaction(function () use ($validated) {
            /*
             * Use the first date as the legacy events.date value.
             *
             * The real list of dates is stored in event_dates.
             */
            $firstDate = $validated['dates'][0]['date'];

            $event = Event::create([
                'public_id' => Str::random(16),
                'name' => $validated['name'],
                'date' => $firstDate,
                'creator_name' => $validated['creator_name'],
                'creator_token' => Str::random(64),
            ]);

            $participant = $event->participants()->create([
                'name' => $validated['creator_name'],
                'participant_token' => Str::random(64),
            ]);

            foreach ($validated['dates'] as $dateData) {
                $eventDate = $event->eventDates()->create([
                    'date' => $dateData['date'],
                ]);

                foreach ($dateData['availability'] as $slot) {
                    $participant->availabilitySlots()->create([
                        'event_date_id' => $eventDate->id,
                        'start_time' => $slot['start_time'],
                        'end_time' => $slot['end_time'],
                    ]);
                }
            }

            return [
                'event' => $event,
                'participant' => $participant,
            ];
        });

        $event = $result['event'];
        $participant = $result['participant'];

        $event->load([
            'eventDates',
            'participants.availabilitySlots.eventDate',
        ]);

        return response()->json([
            'message' => 'Event created successfully.',
            'event' => $event,
            'participant_id' => $participant->id,
            'participant_token' => $participant->participant_token,
            'creator_token' => $event->creator_token,
        ], 201);
    }

    public function show(string $publicId): JsonResponse
    {
        $event = Event::where('public_id', $publicId)
            ->with([
                'eventDates',
                'participants.availabilitySlots.eventDate',
            ])
            ->firstOrFail();

        return response()->json([
            'event' => $event,
        ]);
    }

    public function finalize(
        Request $request,
        string $publicId
    ): JsonResponse {
        $validated = $request->validate([
            'creator_token' => ['required', 'string'],
            'event_date_id' => ['required', 'integer'],
            'start_time' => ['required', 'date_format:H:i'],
            'end_time' => ['required', 'date_format:H:i'],
        ]);

        $event = Event::where('public_id', $publicId)
            ->firstOrFail();

        if ($event->creator_token !== $validated['creator_token']) {
            return response()->json([
                'message' => 'Unauthorized.',
            ], 401);
        }

        if ($event->status !== 'planning') {
            return response()->json([
                'message' => 'This event cannot be finalized.',
            ], 422);
        }

        $eventDate = $event->eventDates()
            ->where('id', $validated['event_date_id'])
            ->first();

        if (!$eventDate) {
            return response()->json([
                'message' => 'The selected event date is invalid.',
            ], 422);
        }

        if ($validated['start_time'] >= $validated['end_time']) {
            return response()->json([
                'message' => 'The end time must be after the start time.',
            ], 422);
        }

        $creator = $event->participants()->first();

        if (!$creator) {
            return response()->json([
                'message' => 'The event creator participant could not be found.',
            ], 422);
        }

        $creatorIsAvailable = $creator->availabilitySlots()
            ->where('event_date_id', $eventDate->id)
            ->where('start_time', '<=', $validated['start_time'])
            ->where('end_time', '>=', $validated['end_time'])
            ->exists();

        if (!$creatorIsAvailable) {
            return response()->json([
                'message' => 'The creator is not available at the selected time.',
            ], 422);
        }

        $event->update([
            'status' => 'finalized',
            'finalized_event_date_id' => $eventDate->id,
            'finalized_start_time' => $validated['start_time'],
            'finalized_end_time' => $validated['end_time'],
            'finalized_at' => now(),
        ]);

        $event->load('finalizedEventDate');

        return response()->json([
            'message' => 'Event finalized successfully.',
            'event' => $event,
        ]);
    }

    public function unfinalize(
        Request $request,
        string $publicId
    ): JsonResponse {
        $validated = $request->validate([
            'creator_token' => ['required', 'string'],
        ]);

        $event = Event::where('public_id', $publicId)
            ->firstOrFail();

        if ($event->creator_token !== $validated['creator_token']) {
            return response()->json([
                'message' => 'Unauthorized.',
            ], 401);
        }

        if ($event->status !== 'finalized') {
            return response()->json([
                'message' => 'This event is not finalized.',
            ], 422);
        }

        $event->update([
            'status' => 'planning',
            'finalized_event_date_id' => null,
            'finalized_start_time' => null,
            'finalized_end_time' => null,
            'finalized_at' => null,
        ]);

        return response()->json([
            'message' => 'Event unfinalized successfully.',
            'event' => $event,
        ]);
    }
}