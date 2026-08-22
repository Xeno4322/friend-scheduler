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
            ->orderBy('date')
            ->get([
                'id',
                'public_id',
                'name',
                'date',
                'creator_name',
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
}
