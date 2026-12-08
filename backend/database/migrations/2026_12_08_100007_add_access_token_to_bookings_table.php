<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            $table->string('access_token', 64)->nullable()->unique();
        });

        // Bookings made before this change need a token too.
        foreach (DB::table('bookings')->whereNull('access_token')->pluck('id') as $id) {
            DB::table('bookings')->where('id', $id)->update(['access_token' => Str::random(40)]);
        }
    }

    public function down(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            $table->dropUnique(['access_token']);
            $table->dropColumn('access_token');
        });
    }
};
