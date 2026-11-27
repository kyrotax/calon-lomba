import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { X } from 'lucide-react';

export default function CompetitionFormDrawer({ terbuka, onTutup, lomba, daftarKategori = [] }) {
    const isEdit = Boolean(lomba);

    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        _method: isEdit ? 'PUT' : 'POST',
        judul: '',
        kategori: daftarKategori[0] || 'Teknologi & IT',
        deskripsi: '',
        tautan_pendaftaran: '',
        tanggal_mulai: '',
        waktu_mulai: '08:00',
        tanggal_akhir: '',
        waktu_akhir: '23:59',
        min_anggota: 1,
        max_anggota: 3,
        status: 'published',
        poster: null,
    });

    useEffect(() => {
        clearErrors();
        if (lomba) {
            setData({
                _method: 'PUT',
                judul: lomba.judul || '',
                kategori: lomba.kategori || daftarKategori[0] || 'Teknologi & IT',
                deskripsi: lomba.deskripsi || '',
                tautan_pendaftaran: lomba.tautan_pendaftaran || '',
                tanggal_mulai: lomba.tanggal_mulai || '',
                waktu_mulai: lomba.waktu_mulai || '08:00',
                tanggal_akhir: lomba.tanggal_akhir || '',
                waktu_akhir: lomba.waktu_akhir || '23:59',
                min_anggota: lomba.min_anggota ?? 1,
                max_anggota: lomba.max_anggota ?? 3,
                status: lomba.status || 'published',
                poster: null,
            });
        } else {
            reset();
            setData('_method', 'POST');
        }
    }, [lomba, terbuka]);

    if (!terbuka) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        const url = isEdit ? `/vendor/competitions/${lomba.id}` : '/vendor/competitions';
        post(url, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => onTutup(),
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-[1px]">
            <div className="flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
                <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4">
                    <div>
                        <h2 className="text-base font-extrabold text-[#0F172A]">
                            {isEdit ? 'Edit Post Lomba' : 'Buat Post Lomba Baru'}
                        </h2>
                        <p className="text-xs text-[#64748B]">
                            Semua jadwal menggunakan zona waktu WIB (Asia/Jakarta).
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onTutup}
                        className="rounded-lg p-1.5 text-[#64748B] hover:bg-slate-100"
                        aria-label="Tutup drawer"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-[#334155]">Judul Lomba</label>
                        <input
                            type="text"
                            value={data.judul}
                            onChange={(e) => setData('judul', e.target.value)}
                            className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                            required
                        />
                        {errors.judul && <p className="mt-1 text-xs text-rose-600">{errors.judul}</p>}
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-[#334155]">Kategori</label>
                            <select
                                value={data.kategori}
                                onChange={(e) => setData('kategori', e.target.value)}
                                className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                            >
                                {daftarKategori.map((kat) => (
                                    <option key={kat} value={kat}>
                                        {kat}
                                    </option>
                                ))}
                            </select>
                            {errors.kategori && <p className="mt-1 text-xs text-rose-600">{errors.kategori}</p>}
                        </div>

                        <div>
                            <label className="mb-1 block text-xs font-semibold text-[#334155]">Status</label>
                            <select
                                value={data.status}
                                onChange={(e) => setData('status', e.target.value)}
                                className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                            >
                                <option value="published">Tayang</option>
                                <option value="archived">Arsip</option>
                            </select>
                            {errors.status && <p className="mt-1 text-xs text-rose-600">{errors.status}</p>}
                        </div>
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-[#334155]">
                            Tautan Pendaftaran Resmi (https://)
                        </label>
                        <input
                            type="url"
                            value={data.tautan_pendaftaran}
                            onChange={(e) => setData('tautan_pendaftaran', e.target.value)}
                            placeholder="https://lomba.id/daftar"
                            className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                            required
                        />
                        {errors.tautan_pendaftaran && (
                            <p className="mt-1 text-xs text-rose-600">{errors.tautan_pendaftaran}</p>
                        )}
                    </div>

                    <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                        <div className="mb-2.5 text-xs font-bold text-[#0F172A]">Jadwal Pendaftaran (WIB)</div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="mb-1 block text-[11px] font-semibold text-[#475569]">
                                    Tanggal Mulai
                                </label>
                                <input
                                    type="date"
                                    value={data.tanggal_mulai}
                                    onChange={(e) => setData('tanggal_mulai', e.target.value)}
                                    className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs focus:border-[#6D28D0] focus:outline-none"
                                    required
                                />
                                {errors.tanggal_mulai && (
                                    <p className="mt-1 text-[11px] text-rose-600">{errors.tanggal_mulai}</p>
                                )}
                            </div>
                            <div>
                                <label className="mb-1 block text-[11px] font-semibold text-[#475569]">
                                    Waktu Mulai
                                </label>
                                <input
                                    type="time"
                                    value={data.waktu_mulai}
                                    onChange={(e) => setData('waktu_mulai', e.target.value)}
                                    className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs focus:border-[#6D28D0] focus:outline-none"
                                    required
                                />
                                {errors.waktu_mulai && (
                                    <p className="mt-1 text-[11px] text-rose-600">{errors.waktu_mulai}</p>
                                )}
                            </div>
                            <div>
                                <label className="mb-1 block text-[11px] font-semibold text-[#475569]">
                                    Tanggal Akhir
                                </label>
                                <input
                                    type="date"
                                    value={data.tanggal_akhir}
                                    onChange={(e) => setData('tanggal_akhir', e.target.value)}
                                    className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs focus:border-[#6D28D0] focus:outline-none"
                                    required
                                />
                                {errors.tanggal_akhir && (
                                    <p className="mt-1 text-[11px] text-rose-600">{errors.tanggal_akhir}</p>
                                )}
                            </div>
                            <div>
                                <label className="mb-1 block text-[11px] font-semibold text-[#475569]">
                                    Waktu Akhir
                                </label>
                                <input
                                    type="time"
                                    value={data.waktu_akhir}
                                    onChange={(e) => setData('waktu_akhir', e.target.value)}
                                    className="w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs focus:border-[#6D28D0] focus:outline-none"
                                    required
                                />
                                {errors.waktu_akhir && (
                                    <p className="mt-1 text-[11px] text-rose-600">{errors.waktu_akhir}</p>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-[#334155]">
                                Minimal Anggota Tim
                            </label>
                            <input
                                type="number"
                                min={1}
                                max={10}
                                value={data.min_anggota}
                                onChange={(e) => setData('min_anggota', Number(e.target.value))}
                                className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                                required
                            />
                            {errors.min_anggota && <p className="mt-1 text-xs text-rose-600">{errors.min_anggota}</p>}
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-[#334155]">
                                Maksimal Anggota Tim
                            </label>
                            <input
                                type="number"
                                min={1}
                                max={10}
                                value={data.max_anggota}
                                onChange={(e) => setData('max_anggota', Number(e.target.value))}
                                className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                                required
                            />
                            {errors.max_anggota && <p className="mt-1 text-xs text-rose-600">{errors.max_anggota}</p>}
                        </div>
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-[#334155]">Deskripsi Lomba</label>
                        <textarea
                            rows={4}
                            value={data.deskripsi}
                            onChange={(e) => setData('deskripsi', e.target.value)}
                            className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                            required
                        />
                        {errors.deskripsi && <p className="mt-1 text-xs text-rose-600">{errors.deskripsi}</p>}
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-[#334155]">
                            Poster Lomba (JPG, PNG, WebP · Maks 2 MB)
                        </label>
                        <input
                            type="file"
                            accept=".jpg,.jpeg,.png,.webp"
                            onChange={(e) => setData('poster', e.target.files?.[0] || null)}
                            className="text-xs text-[#475569]"
                        />
                        {errors.poster && <p className="mt-1 text-xs text-rose-600">{errors.poster}</p>}
                    </div>

                    <div className="flex items-center justify-end gap-3 border-t border-[#E2E8F0] pt-4">
                        <button
                            type="button"
                            onClick={onTutup}
                            className="rounded-xl border border-[#E2E8F0] px-4 py-2 text-xs font-semibold text-[#475569] hover:bg-slate-50"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-xl bg-[#6D28D0] px-5 py-2 text-xs font-bold text-white hover:bg-[#521BA6] disabled:opacity-50"
                        >
                            {processing ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Publikasikan Lomba'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
