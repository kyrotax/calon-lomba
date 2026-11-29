<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class InformasiDosen extends Model
{
    use HasFactory;

    protected $table = 'informasi_dosen';

    protected $fillable = [
        'nip',
        'nama',
        'jabatan_akademik',
        'program_studi',
        'fakultas',
        'lokasi_ruangan',
        'pendidikan_terakhir',
        'foto_path',
        'email',
        'tautan_scholar',
        'tautan_sinta',
        'tautan_linkedin',
        'jumlah_publikasi',
        'jumlah_scopus',
        'peringkat_sinta',
        'h_index',
        'fokus_riset',
        'kategori_lomba',
        'keahlian',
        'publikasi_terpilih',
    ];

    protected function casts(): array
    {
        return [
            'jumlah_publikasi' => 'integer',
            'jumlah_scopus' => 'integer',
            'h_index' => 'integer',
            'kategori_lomba' => 'array',
            'publikasi_terpilih' => 'array',
        ];
    }
}
