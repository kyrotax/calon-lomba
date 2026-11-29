<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('informasi_dosen', function (Blueprint $table) {
            $table->id();
            $table->string('nip')->unique();
            $table->string('nama');
            $table->string('jabatan_akademik')->nullable();
            $table->string('program_studi');
            $table->string('fakultas');
            $table->string('lokasi_ruangan')->nullable();
            $table->string('pendidikan_terakhir')->nullable();
            $table->string('foto_path')->nullable();
            $table->string('email')->unique();
            $table->string('tautan_scholar')->nullable();
            $table->string('tautan_sinta')->nullable();
            $table->string('tautan_linkedin')->nullable();
            $table->unsignedInteger('jumlah_publikasi')->default(0);
            $table->unsignedInteger('jumlah_scopus')->default(0);
            $table->string('peringkat_sinta')->nullable();
            $table->unsignedInteger('h_index')->default(0);
            $table->text('fokus_riset')->nullable();
            $table->json('kategori_lomba')->nullable();
            $table->text('keahlian')->nullable();
            $table->json('publikasi_terpilih')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('informasi_dosen');
    }
};
