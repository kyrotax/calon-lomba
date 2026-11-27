import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import RegistrationDetailDrawer from './RegistrationDetailDrawer';
import { Eye, Search } from 'lucide-react';

export default function Index({ daftarRegistrasi, filter }) {
    const [cari, setCari] = useState(filter?.cari || '');
    const [registrasiTerpilih, setRegistrasiTerpilih] = useState(null);

    const tabsStatus = [
        { kunci: 'semua', label: 'Semua' },
        { kunci: 'registered', label: 'Terdaftar' },
        { kunci: 'cancelled', label: 'Dibatalkan' },
    ];

    const terapkanFilter = (paramsBaru) => {
        router.get(
            '/admin/registrations',
            {
                status: filter?.status || 'semua',
                cari,
                per_halaman: filter?.per_halaman || 20,
                ...paramsBaru,
            },
            { preserveState: true, replace: true }
        );
    };

    return (
        <AdminLayout
            judul="Pantau Registrasi"
            subjudul="Monitoring pendaftaran tim mahasiswa ke lomba (read-only, tanpa alur dosen)."
        >
            <Head title="Pantau Registrasi - Admin CaLo" />

            <div className="rounded-2xl border border-[#E2E8F0] bg-white">
                {/* Baris 1: Filter Chip */}
                <div className="flex flex-wrap items-center gap-2 border-b border-[#E2E8F0] px-5 py-3.5">
                    {tabsStatus.map((tab) => {
                        const aktif = (filter?.status || 'semua') === tab.kunci;
                        return (
                            <button
                                key={tab.kunci}
                                type="button"
                                onClick={() => terapkanFilter({ status: tab.kunci, page: 1 })}
                                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                                    aktif
                                        ? 'bg-[#6D28D0] text-white'
                                        : 'bg-[#F1F5F9] text-[#475569] hover:bg-slate-200'
                                }`}
                            >
                                {tab.label}
                            </button>
                        );
                    })}
                </div>

                {/* Baris 2: Kontrol Tabel */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] px-5 py-3">
                    <div className="flex items-center gap-2 text-xs text-[#475569]">
                        <span>Tampilkan</span>
                        <select
                            value={filter?.per_halaman || 20}
                            onChange={(e) => terapkanFilter({ per_halaman: Number(e.target.value), page: 1 })}
                            aria-label="Jumlah baris per halaman"
                            className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0F172A]"
                        >
                            {[5, 10, 20, 25, 50].map((n) => (
                                <option key={n} value={n}>
                                    {n}
                                </option>
                            ))}
                        </select>
                        <span>baris</span>
                    </div>

                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            terapkanFilter({ cari, page: 1 });
                        }}
                        className="relative w-full sm:w-72"
                    >
                        <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
                        <input
                            type="text"
                            value={cari}
                            onChange={(e) => setCari(e.target.value)}
                            placeholder="Cari nama tim, kode tim, lomba..."
                            className="w-full rounded-xl border border-[#E2E8F0] py-1.5 pr-3 pl-8 text-xs text-[#0F172A] placeholder:text-[#64748B] focus:border-[#6D28D0] focus:outline-none"
                        />
                    </form>
                </div>

                {/* Tabel */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                            <tr>
                                <th className="px-5 py-3">Tim</th>
                                <th className="px-5 py-3">Lomba</th>
                                <th className="px-5 py-3">Jumlah Anggota</th>
                                <th className="px-5 py-3">Waktu Daftar</th>
                                <th className="px-5 py-3">Status</th>
                                <th className="px-5 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E2E8F0]">
                            {daftarRegistrasi.data.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-5 py-10 text-center text-xs text-[#64748B]">
                                        Belum ada data registrasi tim.
                                    </td>
                                </tr>
                            ) : (
                                daftarRegistrasi.data.map((item) => (
                                    <tr key={item.id} className="hover:bg-slate-50/70">
                                        <td className="px-5 py-3.5">
                                            <div className="font-semibold text-[#0F172A]">{item.nama_tim}</div>
                                            <div className="font-mono text-xs text-[#64748B]">{item.kode_tim}</div>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <div className="font-medium text-[#0F172A]">{item.judul_lomba}</div>
                                            <div className="text-xs text-[#64748B]">{item.kategori_lomba}</div>
                                        </td>
                                        <td className="px-5 py-3.5 text-xs text-[#475569]">
                                            {Array.isArray(item.anggota_tim) ? item.anggota_tim.length : 0} anggota
                                        </td>
                                        <td className="px-5 py-3.5 text-xs text-[#475569]">{item.waktu_daftar}</td>
                                        <td className="px-5 py-3.5">
                                            <span
                                                className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                    item.status === 'registered'
                                                        ? 'bg-emerald-50 text-emerald-700'
                                                        : 'bg-rose-50 text-rose-700'
                                                }`}
                                            >
                                                {item.status === 'registered' ? 'Terdaftar' : 'Dibatalkan'}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5 text-right">
                                            <button
                                                type="button"
                                                onClick={() => setRegistrasiTerpilih(item)}
                                                aria-label={`Lihat detail anggota tim ${item.nama_tim}`}
                                                title="Lihat Detail Anggota"
                                                className="rounded-lg border border-[#E2E8F0] p-1.5 text-[#475569] hover:border-[#6D28D0] hover:text-[#6D28D0]"
                                            >
                                                <Eye className="h-4 w-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <RegistrationDetailDrawer
                terbuka={Boolean(registrasiTerpilih)}
                onTutup={() => setRegistrasiTerpilih(null)}
                registrasi={registrasiTerpilih}
            />
        </AdminLayout>
    );
}
