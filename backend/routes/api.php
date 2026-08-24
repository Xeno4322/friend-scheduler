<?php

use App\Http\Controllers\Api\EventController;
use App\Http\Controllers\Api\ParticipantController;
use Illuminate\Support\Facades\Route;

Route::get('/events', [EventController::class, 'index']);
Route::get('/events/{publicId}', [EventController::class, 'show']);
Route::post('/events', [EventController::class, 'store']);

Route::post(
    '/events/{publicId}/finalize',
    [EventController::class, 'finalize']
);

Route::post(
    '/events/{publicId}/unfinalize',
    [EventController::class, 'unfinalize']
);

Route::post(
    '/events/{publicId}/participants',
    [ParticipantController::class, 'store']
);

Route::put(
    '/participants/{participant}/availability',
    [ParticipantController::class, 'updateAvailability']
);