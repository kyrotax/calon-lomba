import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import VendorLayout from '@/Layouts/VendorLayout';
import CompetitionFormDrawer from './CompetitionFormDrawer';
import { Plus, Search, Pencil, Archive, Send, Calendar, Users, ExternalLink } from 'lucide-react';

export default function Index({ daftarLomba, daftarKategori = [], filter }) {
    const [cari, setCari] = useState(filter?.cari || '');
    const [drawerTerbuka, setDrawerTerbuka] = useState(false);
    const [lombaTerpilih, setLombaTerpilih] = useState(null);

    const tabsStatus = [
        { kunci: 'semua', label: 'Semua' },
        { kunci: 'published', label: 'Tayang' },
        { kunci: 'archived', label: 'Arsip' },
    ];

    const terapkanFilter = (paramsBaru) => {
        router.get(
            '/vendor/competitions',
            {
                status: filter?.status || 'semua',
                cari,
                ...paramsBaru,
            },
            { preserveState: true, replace: true }
        );
    };

    const bukaBuat = () => {
        setLombaTerpilih(null);
        setDrawerTerbuka(true);
    };

    const bukaEdit = (lomba) => {
        setLombaTerpilih(lomba);
        setDrawerTerbuka(true);
    };

    const ubahStatus = (lomba, statusBaru) => {
        router.patch(
            `/vendor/competitions/${lomba.id}/status`,
            { status: statusBaru },
            { preserveScroll: true }
        );
    };

    return (
        <VendorLayout
            judul="Kelola Post Lomba"
            subjudul="Buat, perbarui, dan pantau daftar lomba yang Anda selenggarakan."
        >
            <Head title="Kelola Lomba - Vendor CaLo" />

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                    {tabsStatus.map((tab) => {
                        const aktif = (filter?.status || 'semua') === tab.kunci;
                        return (
                            <button
                                key={tab.kunci}
                                type="button"
                                onClick={() => terapkanFilter({ status: tab.kunci, page: 1 })}
                                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                                    aktif
                                        ? 'bg-[#6D28D0] text-white'
                                        : 'border border-[#E2E8F0] bg-white text-[#475569] hover:bg-slate-50'
                                }`}
                            >
                                {tab.label}
                            </button>
                        );
                    })}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            terapkanFilter({ cari, page: 1 });
                        }}
                        className="relative w-64"
                    >
                        <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
                        <input
                            type="text"
                            value={cari}
                            onChange={(e) => setCari(e.target.value)}
                            placeholder="Cari judul atau kategori..."
                            className="w-full rounded-xl border border-[#E2E8F0] bg-white py-2 pr-3 pl-8 text-xs focus:border-[#6D28D0] focus:outline-none"
                        />
                    </form>

                    <button
                        type="button"
                        onClick={bukaBuat}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#B8F818] px-4 py-2 text-xs font-extrabold text-[#3E1282] shadow-sm transition hover:brightness-95"
                    >
                        <Plus className="h-4 w-4" />
                        <span>Buat Lomba</span>
                    </button>
                </div>
            </div>

            {daftarLomba.data.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-white px-6 py-14 text-center">
                    <p className="text-sm font-bold text-[#0F172A]">Belum ada post lomba</p>
                    <p className="mt-1 text-xs text-[#64748B]">
                        Klik tombol &ldquo;Buat Lomba&rdquo; untuk mempublikasikan kompetisi pertama Anda.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {daftarLomba.data.map((item) => (
                        <article
                            key={item.id}
                            className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 transition hover:border-[#6D28D0]/40"
                        >
                            <div>
                                <div className="flex items-start justify-between gap-2">
                                    <span className="rounded-full bg-[#F5F3FF] px-2.5 py-0.5 text-[11px] font-bold text-[#6D28D0]">
                                        {item.kategori}
                                    </span>
                                    <span
                                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                                            item.status === 'published'
                                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                                : 'border-amber-200 bg-amber-50 text-amber-700'
                                        }`}
                                    >
                                        {item.status === 'published' ? 'Tayang' : 'Arsip'}
                                    </span>
                                </div>

                                <h3 className="mt-3 text-base font-extrabold text-[#0F172A]">{item.judul}</h3>
                                <p className="mt-1 line-clamp-2 text-xs text-[#64748B]">{item.deskripsi}</p>

                                <div className="mt-4 space-y-1.5 rounded-xl bg-[#F8FAFC] p-3 text-xs text-[#475569]">
                                    <div className="flex items-center gap-2">
                                        <Calendar className="h-3.5 w-3.5 text-[#6D28D0]" />
                                        <span>
                                            Mulai: {item.tanggal_mulai_label}, {item.waktu_mulai_jam_label}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Calendar className="h-3.5 w-3.5 text-rose-500" />
                                        <span>
                                            Akhir: {item.tanggal_akhir_label}, {item.waktu_akhir_jam_label}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Users className="h-3.5 w-3.5 text-[#6D28D0]" />
                                        <span>
                                            Tim: {item.min_anggota}–{item.max_anggota} anggota · {item.jumlah_pendaftar}{' '}
                                            pendaftar
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-4 flex items-center justify-between border-t border-[#E2E8F0] pt-3">
                                <a
                                    href={item.tautan_pendaftaran}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#6D28D0] hover:underline"
                                >
                                    <span>Tautan</span>
                                    <ExternalLink className="h-3 w-3" />
                                </a>

                                <div className="flex items-center gap-1.5">
                                    <button
                                        type="button"
                                        onClick={() => bukaEdit(item)}
                                        className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-semibold text-[#475569] hover:border-[#6D28D0] hover:text-[#6D28D0]"
                                    >
                                        <Pencil className="h-3.5 w-3.5" />
                                        <span>Edit</span>
                                    </button>
                                    {item.status === 'published' ? (
                                        <button
                                            type="button"
                                            onClick={() => ubahStatus(item, 'archived')}
                                            className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-50"
                                        >
                                            <Archive className="h-3.5 w-3.5" />
                                            <span>Arsipkan</span>
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => ubahStatus(item, 'published')}
                                            className="inline-flex items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                                        >
                                            <Send className="h-3.5 w-3.5" />
                                            <span>Publikasikan</span>
                                        </button>
                                    )}
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            <CompetitionFormDrawer
                terbuka={drawerTerbuka}
                onTutup={() => setDrawerTerbuka(false)}
                lomba={lombaTerpilih}
                daftarKategori={daftarKategori}
            />
        </VendorLayout>
    );
}
