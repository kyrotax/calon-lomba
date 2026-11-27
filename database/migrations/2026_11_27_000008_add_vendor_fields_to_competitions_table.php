<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('competitions', function (Blueprint $table) {
            if (! Schema::hasColumn('competitions', 'poster_path')) {
                $table->string('poster_path')->nullable()->after('registration_url');
            }
            if (! Schema::hasColumn('competitions', 'min_team_size')) {
                $table->unsignedTinyInteger('min_team_size')->default(1)->after('poster_path');
            }
            if (! Schema::hasColumn('competitions', 'max_team_size')) {
                $table->unsignedTinyInteger('max_team_size')->default(3)->after('min_team_size');
            }
            if (! Schema::hasColumn('competitions', 'requires_advisor')) {
                $table->boolean('requires_advisor')->default(false)->after('max_team_size');
            }
        });
    }

    public function down(): void
    {
        Schema::table('competitions', function (Blueprint $table) {
            $table->dropColumn(['poster_path', 'min_team_size', 'max_team_size', 'requires_advisor']);
        });
    }
};
