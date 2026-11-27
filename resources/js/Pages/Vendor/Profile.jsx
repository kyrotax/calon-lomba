import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import VendorLayout from '@/Layouts/VendorLayout';

export default function Profile({ profil }) {
    const { data, setData, post, processing, errors } = useForm({
        _method: 'PUT',
        nama_organisasi: profil?.nama_organisasi || '',
        tipe_organisasi: profil?.tipe_organisasi || 'komunitas',
        deskripsi: profil?.deskripsi || '',
        tautan_website: profil?.tautan_website || '',
        email_kontak: profil?.email_kontak || '',
        telepon_kontak: profil?.telepon_kontak || '+62',
        logo: null,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/vendor/profile', {
            forceFormData: true,
        });
    };

    return (
        <VendorLayout
            judul="Profil Organisasi"
            subjudul="Lengkapi identitas organisasi Anda sebelum mempublikasikan lomba."
        >
            <Head title="Profil Organisasi - Vendor CaLo" />

            <div className="mx-auto max-w-3xl rounded-2xl border border-[#E2E8F0] bg-white p-6">
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="flex flex-wrap items-center gap-4 border-b border-[#E2E8F0] pb-5">
                        {profil?.logo_url ? (
                            <img
                                src={profil.logo_url}
                                alt="Logo organisasi"
                                className="h-16 w-16 rounded-2xl border border-[#E2E8F0] object-cover"
                            />
                        ) : (
                            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F5F3FF] text-lg font-extrabold text-[#6D28D0]">
                                {(data.nama_organisasi || 'V').charAt(0).toUpperCase()}
                            </div>
                        )}
                        <div>
                            <label className="block text-xs font-semibold text-[#334155]">
                                Logo Organisasi (JPG, PNG, WebP · Maks 1 MB)
                            </label>
                            <input
                                type="file"
                                accept=".jpg,.jpeg,.png,.webp"
                                onChange={(e) => setData('logo', e.target.files?.[0] || null)}
                                className="mt-1.5 text-xs text-[#475569]"
                            />
                            {errors.logo && <p className="mt-1 text-xs text-rose-600">{errors.logo}</p>}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-[#334155]">Nama Organisasi</label>
                            <input
                                type="text"
                                value={data.nama_organisasi}
                                onChange={(e) => setData('nama_organisasi', e.target.value)}
                                className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                                required
                            />
                            {errors.nama_organisasi && (
                                <p className="mt-1 text-xs text-rose-600">{errors.nama_organisasi}</p>
                            )}
                        </div>

                        <div>
                            <label className="mb-1 block text-xs font-semibold text-[#334155]">Tipe Organisasi</label>
                            <select
                                value={data.tipe_organisasi}
                                onChange={(e) => setData('tipe_organisasi', e.target.value)}
                                className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                            >
                                <option value="komunitas">Komunitas</option>
                                <option value="himpunan">Himpunan Mahasiswa</option>
                                <option value="perusahaan">Perusahaan / Startup</option>
                                <option value="instansi">Instansi Pemerintah / Kampus</option>
                                <option value="lainnya">Lainnya</option>
                            </select>
                            {errors.tipe_organisasi && (
                                <p className="mt-1 text-xs text-rose-600">{errors.tipe_organisasi}</p>
                            )}
                        </div>
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-[#334155]">Deskripsi Organisasi</label>
                        <textarea
                            rows={4}
                            value={data.deskripsi}
                            onChange={(e) => setData('deskripsi', e.target.value)}
                            className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                            required
                        />
                        {errors.deskripsi && <p className="mt-1 text-xs text-rose-600">{errors.deskripsi}</p>}
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-[#334155]">
                                Website (https://)
                            </label>
                            <input
                                type="url"
                                value={data.tautan_website}
                                onChange={(e) => setData('tautan_website', e.target.value)}
                                placeholder="https://organisasi.id"
                                className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                            />
                            {errors.tautan_website && (
                                <p className="mt-1 text-xs text-rose-600">{errors.tautan_website}</p>
                            )}
                        </div>

                        <div>
                            <label className="mb-1 block text-xs font-semibold text-[#334155]">Email Kontak</label>
                            <input
                                type="email"
                                value={data.email_kontak}
                                onChange={(e) => setData('email_kontak', e.target.value)}
                                className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                                required
                            />
                            {errors.email_kontak && (
                                <p className="mt-1 text-xs text-rose-600">{errors.email_kontak}</p>
                            )}
                        </div>

                        <div>
                            <label className="mb-1 block text-xs font-semibold text-[#334155]">
                                Telepon Kontak (+62)
                            </label>
                            <input
                                type="text"
                                value={data.telepon_kontak}
                                onChange={(e) => setData('telepon_kontak', e.target.value)}
                                className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                                required
                            />
                            {errors.telepon_kontak && (
                                <p className="mt-1 text-xs text-rose-600">{errors.telepon_kontak}</p>
                            )}
                        </div>
                    </div>

                    <div className="flex justify-end pt-2">
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-xl bg-[#6D28D0] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#521BA6] disabled:opacity-50"
                        >
                            {processing ? 'Menyimpan...' : 'Simpan Profil Organisasi'}
                        </button>
                    </div>
                </form>
            </div>
        </VendorLayout>
    );
}
