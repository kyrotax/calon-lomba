import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import CompetitionModerationDrawer from './CompetitionModerationDrawer';
import { Pencil, Trash2, RotateCcw, Search } from 'lucide-react';

export default function Index({ daftarLomba, filter }) {
    const [cari, setCari] = useState(filter?.cari || '');
    const [drawerTerbuka, setDrawerTerbuka] = useState(false);
    const [lombaTerpilih, setLombaTerpilih] = useState(null);
    const [modeHapus, setModeHapus] = useState(false);

    const tabsStatus = [
        { kunci: 'semua', label: 'Semua' },
        { kunci: 'published', label: 'Tayang' },
        { kunci: 'archived', label: 'Arsip' },
        { kunci: 'removed', label: 'Dihapus' },
    ];

    const terapkanFilter = (paramsBaru) => {
        router.get(
            '/admin/competitions',
            {
                status: filter?.status || 'semua',
                cari,
                per_halaman: filter?.per_halaman || 20,
                ...paramsBaru,
            },
            { preserveState: true, replace: true }
        );
    };

    const bukaDrawer = (lomba, hapus = false) => {
        setLombaTerpilih(lomba);
        setModeHapus(hapus);
        setDrawerTerbuka(true);
    };

    const pulihkanLomba = (lomba) => {
        router.patch(`/admin/competitions/${lomba.id}/restore`, {}, { preserveScroll: true });
    };

    const badgeStatus = {
        published: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        archived: 'bg-amber-50 text-amber-700 border-amber-200',
        removed: 'bg-rose-50 text-rose-700 border-rose-200',
    };

    const labelStatus = {
        published: 'Tayang',
        archived: 'Arsip',
        removed: 'Dihapus',
    };

    return (
        <AdminLayout
            judul="Kelola Lomba"
            subjudul="Kelola informasi lomba, status tayang/arsip, serta penghapusan aman dengan alasan."
        >
            <Head title="Kelola Lomba - Admin CaLo" />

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
                            placeholder="Cari judul lomba, kategori, vendor..."
                            className="w-full rounded-xl border border-[#E2E8F0] py-1.5 pr-3 pl-8 text-xs text-[#0F172A] placeholder:text-[#64748B] focus:border-[#6D28D0] focus:outline-none"
                        />
                    </form>
                </div>

                {/* Tabel */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                            <tr>
                                <th className="px-5 py-3">Lomba & Penyelenggara</th>
                                <th className="px-5 py-3">Kategori</th>
                                <th className="px-5 py-3 whitespace-nowrap">Tanggal Mulai</th>
                                <th className="px-5 py-3 whitespace-nowrap">Waktu Mulai</th>
                                <th className="px-5 py-3 whitespace-nowrap">Tanggal Akhir</th>
                                <th className="px-5 py-3 whitespace-nowrap">Waktu Akhir</th>
                                <th className="px-5 py-3">Status</th>
                                <th className="px-5 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E2E8F0]">
                            {daftarLomba.data.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="px-5 py-10 text-center text-xs text-[#64748B]">
                                        Tidak ada lomba yang cocok dengan filter saat ini.
                                    </td>
                                </tr>
                            ) : (
                                daftarLomba.data.map((item) => (
                                    <tr key={item.id} className="hover:bg-slate-50/70">
                                        <td className="px-5 py-3.5">
                                            <div className="font-semibold text-[#0F172A]">{item.judul}</div>
                                            <div className="text-xs text-[#64748B]">{item.penyelenggara}</div>
                                        </td>
                                        <td className="px-5 py-3.5 text-xs text-[#475569]">{item.kategori}</td>
                                        <td className="px-5 py-3.5 text-xs whitespace-nowrap text-[#475569]">{item.tanggal_mulai_label || '-'}</td>
                                        <td className="px-5 py-3.5 text-xs whitespace-nowrap text-[#475569]">{item.waktu_mulai_jam_label || '-'}</td>
                                        <td className="px-5 py-3.5 text-xs whitespace-nowrap text-[#475569]">{item.tanggal_akhir_label || '-'}</td>
                                        <td className="px-5 py-3.5 text-xs whitespace-nowrap text-[#475569]">{item.waktu_akhir_jam_label || '-'}</td>
                                        <td className="px-5 py-3.5">
                                            <span
                                                className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                                                    badgeStatus[item.status] || 'bg-slate-100 text-slate-700'
                                                }`}
                                            >
                                                {labelStatus[item.status] || item.status}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <div className="flex items-center justify-end gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => bukaDrawer(item, false)}
                                                    aria-label={`Edit lomba ${item.judul}`}
                                                    title="Edit Lomba"
                                                    className="rounded-lg border border-[#E2E8F0] p-1.5 text-[#475569] hover:border-[#6D28D0] hover:text-[#6D28D0]"
                                                >
                                                    <Pencil className="h-4 w-4" />
                                                </button>
                                                {item.status === 'removed' ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => pulihkanLomba(item)}
                                                        aria-label={`Pulihkan lomba ${item.judul}`}
                                                        title="Pulihkan ke Arsip"
                                                        className="rounded-lg border border-[#E2E8F0] p-1.5 text-emerald-600 hover:border-emerald-300 hover:bg-emerald-50"
                                                    >
                                                        <RotateCcw className="h-4 w-4" />
                                                    </button>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        onClick={() => bukaDrawer(item, true)}
                                                        aria-label={`Hapus lomba ${item.judul}`}
                                                        title="Hapus Lomba"
                                                        className="rounded-lg border border-[#E2E8F0] p-1.5 text-rose-600 hover:border-rose-300 hover:bg-rose-50"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Paginasi */}
                {daftarLomba.links && daftarLomba.links.length > 3 && (
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] px-5 py-3 text-xs text-[#64748B]">
                        <span>
                            Menampilkan {daftarLomba.from || 0}–{daftarLomba.to || 0} dari {daftarLomba.total} lomba
                        </span>
                        <div className="flex flex-wrap gap-1">
                            {daftarLomba.links.map((link, idx) => (
                                <button
                                    key={idx}
                                    type="button"
                                    disabled={!link.url}
                                    onClick={() => link.url && router.get(link.url, {}, { preserveState: true })}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                                        link.active
                                            ? 'border-[#6D28D0] bg-[#6D28D0] text-white'
                                            : 'border-[#E2E8F0] bg-white text-[#475569] hover:bg-slate-50 disabled:opacity-40'
                                    }`}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>

            <CompetitionModerationDrawer
                terbuka={drawerTerbuka}
                onTutup={() => setDrawerTerbuka(false)}
                lomba={lombaTerpilih}
                modeHapusAwal={modeHapus}
            />
        </AdminLayout>
    );
}
