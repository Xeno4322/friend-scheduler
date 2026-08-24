<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('events', function (Blueprint $table) {
            $table->foreignId('finalized_event_date_id')
                ->nullable()
                ->after('status')
                ->constrained('event_dates')
                ->nullOnDelete();

            $table->time('finalized_start_time')
                ->nullable()
                ->after('finalized_event_date_id');

            $table->time('finalized_end_time')
                ->nullable()
                ->after('finalized_start_time');

            $table->timestamp('finalized_at')
                ->nullable()
                ->after('finalized_end_time');
        });
    }

    public function down(): void
    {
        Schema::table('events', function (Blueprint $table) {
            $table->dropForeign([
                'finalized_event_date_id',
            ]);

            $table->dropColumn([
                'finalized_event_date_id',
                'finalized_start_time',
                'finalized_end_time',
                'finalized_at',
            ]);
        });
    }
};