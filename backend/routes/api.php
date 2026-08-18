<?php

use App\Http\Controllers\Api\EventController;
use App\Http\Controllers\Api\ParticipantController;
use Illuminate\Support\Facades\Route;

Route::post('/events', [EventController::class, 'store']);
Route::get('/events/{publicId}', [EventController::class, 'show']);

Route::post(
    '/events/{publicId}/participants',
    [ParticipantController::class, 'store']
);

Route::put(
    '/participants/{participant}/availability',
    [ParticipantController::class, 'updateAvailability']
);