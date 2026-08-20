<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Event extends Model
{
    protected $fillable = [
        'public_id',
        'name',
        'date',
        'creator_name',
        'creator_token',
    ];

    protected $hidden = [
        'creator_token',
    ];

    protected $casts = [
        'date' => 'date',
    ];

    public function participants(): HasMany
    {
        return $this->hasMany(Participant::class);
    }

    public function eventDates(): HasMany
    {
        return $this->hasMany(EventDate::class);
    }
}
