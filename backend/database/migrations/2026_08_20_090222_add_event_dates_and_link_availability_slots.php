<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        /*
         * 1. Create event_dates table.
         */
        Schema::create('event_dates', function (Blueprint $table) {
            $table->id();

            $table->foreignId('event_id')
                ->constrained()
                ->cascadeOnDelete();

            $table->date('date');

            $table->timestamps();

            $table->unique(['event_id', 'date']);
        });

        /*
         * 2. Copy the existing events.date into event_dates.
         * 
         * This preserves the existing events.
         */
        DB::table('events')->orderBy('id')->each(function ($event) {
            DB::table('event_dates')->insert([
                'event_id' => $event->id,
                'date' => $event->date,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        });

        /*
         * 3. Add event_date_id to availability_slots.
         * 
         * It is temporarily nullable because existing
         * availability slots don't have an event date yet.
         */
        Schema::table('availability_slots', function (Blueprint $table) {
            $table->foreignId('event_date_id')
                ->nullable()
                ->after('participant_id')
                ->constrained('event_dates')
                ->cascadeOnDelete();
        });

        /*
         * 4. Connect every existing availability slot
         *    to its participant's event date.
         */
        DB::statement('
            UPDATE availability_slots
            INNER JOIN participants
                ON participants.id = availability_slots.participant_id
            INNER JOIN event_dates
                ON event_dates.event_id = participants.event_id
            SET availability_slots.event_date_id = event_dates.id
        ');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('availability_slots', function (Blueprint $table) {
            $table->dropForeign(['event_date_id']);
            $table->dropColumn('event_date_id');
        });

        Schema::dropIfExists('event_dates');
    }
};
