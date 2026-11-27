import React, { useEffect, useState } from 'react';
import { useForm, router } from '@inertiajs/react';
import SlideOverDrawer from '@/Components/Admin/SlideOverDrawer';

export default function CompetitionModerationDrawer({ terbuka, onTutup, lomba, modeHapusAwal = false }) {
    const [alasanHapus, setAlasanHapus] = useState('');
    const [errorHapus, setErrorHapus] = useState('');

    const { data, setData, put, processing, errors, clearErrors, transform } = useForm({
        judul: '',
        kategori: '',
        tautan_pendaftaran: '',
        tanggal_mulai: '',
        waktu_mulai: '',
        tanggal_akhir: '',
        waktu_akhir: '',
    });

    useEffect(() => {
        clearErrors();
        setAlasanHapus('');
        setErrorHapus('');
        if (lomba) {
            const [tglMulai = '', jamMulai = ''] = (lomba.waktu_mulai || '').split('T');
            const [tglAkhir = '', jamAkhir = ''] = (lomba.waktu_berakhir || '').split('T');
            setData({
                judul: lomba.judul || '',
                kategori: lomba.kategori || '',
                tautan_pendaftaran: lomba.tautan_pendaftaran || '',
                tanggal_mulai: tglMulai,
                waktu_mulai: jamMulai,
                tanggal_akhir: tglAkhir,
                waktu_akhir: jamAkhir,
            });
        }
    }, [lomba, terbuka]);

    if (!lomba) return null;

    const handleSimpan = (e) => {
        e.preventDefault();
        transform((formData) => ({
            judul: formData.judul,
            kategori: formData.kategori,
            tautan_pendaftaran: formData.tautan_pendaftaran,
            waktu_mulai: formData.tanggal_mulai
                ? `${formData.tanggal_mulai}T${formData.waktu_mulai || '00:00'}`
                : '',
            waktu_berakhir: formData.tanggal_akhir
                ? `${formData.tanggal_akhir}T${formData.waktu_akhir || '23:59'}`
                : '',
        }));
        put(`/admin/competitions/${lomba.id}`, {
            preserveScroll: true,
            onSuccess: () => onTutup(),
        });
    };

    const handleUbahStatus = (statusBaru) => {
        router.patch(
            `/admin/competitions/${lomba.id}/status`,
            { status: statusBaru },
            {
                preserveScroll: true,
                onSuccess: () => onTutup(),
            }
        );
    };

    const handleHapus = (e) => {
        e.preventDefault();
        if (alasanHapus.trim().length < 10) {
            setErrorHapus('Alasan penghapusan minimal 10 karakter.');
            return;
        }
        router.delete(`/admin/competitions/${lomba.id}`, {
            data: { alasan_hapus: alasanHapus },
            preserveScroll: true,
            onSuccess: () => onTutup(),
            onError: (err) => setErrorHapus(err.alasan_hapus || 'Gagal menghapus lomba.'),
        });
    };

    return (
        <SlideOverDrawer
            terbuka={terbuka}
            onTutup={onTutup}
            judul={modeHapusAwal ? 'Hapus Lomba' : 'Kelola Detail Lomba'}
            subjudul={`Penyelenggara: ${lomba.penyelenggara}`}
        >
            {!modeHapusAwal ? (
                <div className="space-y-6">
                    <form onSubmit={handleSimpan} className="space-y-4">
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-[#0F172A]">Judul Lomba</label>
                            <input
                                type="text"
                                value={data.judul}
                                onChange={(e) => setData('judul', e.target.value)}
                                required
                                className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                            />
                            {errors.judul && <p className="mt-1 text-xs text-rose-600">{errors.judul}</p>}
                        </div>

                        <div>
                            <label className="mb-1 block text-xs font-semibold text-[#0F172A]">Kategori</label>
                            <input
                                type="text"
                                value={data.kategori}
                                onChange={(e) => setData('kategori', e.target.value)}
                                required
                                className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                            />
                            {errors.kategori && <p className="mt-1 text-xs text-rose-600">{errors.kategori}</p>}
                        </div>

                        <div>
                            <label className="mb-1 block text-xs font-semibold text-[#0F172A]">Tautan Pendaftaran</label>
                            <input
                                type="url"
                                value={data.tautan_pendaftaran}
                                onChange={(e) => setData('tautan_pendaftaran', e.target.value)}
                                className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                            />
                            {errors.tautan_pendaftaran && (
                                <p className="mt-1 text-xs text-rose-600">{errors.tautan_pendaftaran}</p>
                            )}
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">Tanggal Mulai (WIB)</label>
                                <input
                                    type="date"
                                    value={data.tanggal_mulai}
                                    onChange={(e) => setData('tanggal_mulai', e.target.value)}
                                    className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs focus:border-[#6D28D0] focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">Waktu Mulai (WIB)</label>
                                <input
                                    type="time"
                                    value={data.waktu_mulai}
                                    onChange={(e) => setData('waktu_mulai', e.target.value)}
                                    className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs focus:border-[#6D28D0] focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">Tanggal Akhir (WIB)</label>
                                <input
                                    type="date"
                                    value={data.tanggal_akhir}
                                    onChange={(e) => setData('tanggal_akhir', e.target.value)}
                                    required
                                    className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs focus:border-[#6D28D0] focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">Waktu Akhir (WIB)</label>
                                <input
                                    type="time"
                                    value={data.waktu_akhir}
                                    onChange={(e) => setData('waktu_akhir', e.target.value)}
                                    required
                                    className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs focus:border-[#6D28D0] focus:outline-none"
                                />
                                {errors.waktu_berakhir && (
                                    <p className="mt-1 text-xs text-rose-600">{errors.waktu_berakhir}</p>
                                )}
                            </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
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
                                className="rounded-xl bg-[#6D28D0] px-4 py-2 text-xs font-semibold text-white hover:bg-[#521BA6]"
                            >
                                {processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                            </button>
                        </div>
                    </form>

                    {lomba.status !== 'removed' && (
                        <div className="border-t border-[#E2E8F0] pt-4">
                            <div className="mb-2 text-xs font-bold text-[#0F172A]">Ubah Status Tayang</div>
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => handleUbahStatus('published')}
                                    className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                                >
                                    Tayangkan
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleUbahStatus('archived')}
                                    className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-700 hover:bg-amber-100"
                                >
                                    Arsipkan
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            ) : (
                <form onSubmit={handleHapus} className="space-y-4">
                    <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-800">
                        Anda akan menghapus lomba <strong>{lomba.judul}</strong>. Lomba berstatus dihapus dapat dipulihkan kembali ke Arsip.
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                            Alasan Penghapusan (min. 10 karakter)
                        </label>
                        <textarea
                            rows={4}
                            value={alasanHapus}
                            onChange={(e) => {
                                setAlasanHapus(e.target.value);
                                setErrorHapus('');
                            }}
                            placeholder="Jelaskan alasan penghapusan lomba ini..."
                            required
                            className="w-full rounded-xl border border-[#E2E8F0] p-3 text-sm focus:border-rose-500 focus:outline-none"
                        />
                        {errorHapus && <p className="mt-1 text-xs text-rose-600">{errorHapus}</p>}
                    </div>
                    <div className="flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={onTutup}
                            className="rounded-xl border border-[#E2E8F0] px-4 py-2 text-xs font-semibold text-[#475569]"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                        >
                            Konfirmasi Hapus
                        </button>
                    </div>
                </form>
            )}
        </SlideOverDrawer>
    );
}
