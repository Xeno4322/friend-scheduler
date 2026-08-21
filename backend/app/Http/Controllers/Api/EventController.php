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
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'date' => ['required', 'date'],
            'creator_name' => ['required', 'string', 'max:255'],

            'availability' => ['required', 'array', 'min:1'],
            'availability.*.start_time' => ['required', 'date_format:H:i'],
            'availability.*.end_time' => ['required', 'date_format:H:i'],
        ]);

        $event = DB::transaction(function () use ($validated){
            
            $event = Event::create([
                'public_id' => Str::random(16),
                'name' => $validated['name'],
                'date' => $validated['date'],
                'creator_name' => $validated['creator_name'],
                'creator_token' => Str::random(64),
            ]);

            $eventDate = $event->eventDates()->create([
                'date' => $validated['date'],
            ]);

            $participant = $event->participants()->create([
                'name' => $validated['creator_name'],
                'participant_token' => Str::random(64),
            ]);

            foreach ($validated['availability'] as $slot){
                $participant->availabilitySlots()->create([
                    'event_date_id' => $eventDate->id,
                    'start_time' => $slot['start_time'],
                    'end_time' => $slot['end_time'],
                ]);
            }

            return $event;
        });
        
        $event->load([
            'eventDates',
            'participants.availabilitySlots.eventDate',
            ]);
        
        return response()->json([
            'message' => 'Event created successfully.',
            'event' => $event,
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
