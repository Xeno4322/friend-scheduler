<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Event extends Model
{
    protected $fillable = [
        'public_id',
        'name',
        'date',
        'creator_name',
        'creator_token',
        'status',
        'finalized_event_date_id',
        'finalized_start_time',
        'finalized_end_time',
        'finalized_at',
    ];

    protected $hidden = [
        'creator_token',
    ];

    protected $casts = [
        'date' => 'date',
        'finalized_at' => 'datetime',
    ];

    public function participants(): HasMany
    {
        return $this->hasMany(Participant::class);
    }

    public function eventDates(): HasMany
    {
        return $this->hasMany(EventDate::class);
    }

    public function finalizedEventDate(): BelongsTo
    {
        return $this->belongsTo(
            EventDate::class,
            'finalized_event_date_id',
        );
    }
}
