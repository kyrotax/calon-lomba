<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('role')->default('student')->after('email');
            $table->string('phone', 20)->nullable()->unique()->after('role');
            $table->boolean('is_active')->default(true)->after('phone');
            $table->timestamp('otp_verified_at')->nullable()->after('is_active');
            $table->string('organization_name')->nullable()->after('otp_verified_at');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['role', 'phone', 'is_active', 'otp_verified_at', 'organization_name']);
        });
    }
};
