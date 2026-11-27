import React, { useEffect, useState } from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import VendorLayout from '@/Layouts/VendorLayout';
import { Building2, Globe, Mail, Phone, ShieldCheck, Sparkles, Trophy, Upload } from 'lucide-react';

const LABEL_TIPE = {
    komunitas: 'Komunitas',
    himpunan: 'Himpunan Mahasiswa',
    perusahaan: 'Perusahaan / Startup',
    instansi: 'Instansi Pemerintah / Kampus',
    lainnya: 'Lainnya',
};

export default function Profile({ profil }) {
    const { auth } = usePage().props;
    const [previewLogo, setPreviewLogo] = useState(profil?.logo_url || null);

    const { data, setData, post, processing, errors } = useForm({
        _method: 'PUT',
        nama_organisasi: profil?.nama_organisasi || '',
        tipe_organisasi: profil?.tipe_organisasi || 'komunitas',
        deskripsi: profil?.deskripsi || '',
        tautan_website: profil?.tautan_website || '',
        email_kontak: profil?.email_kontak || auth?.user?.email || '',
        telepon_kontak: profil?.telepon_kontak || auth?.user?.phone || '+62',
        logo: null,
    });

    useEffect(() => {
        if (!data.logo) return;
        const objectUrl = URL.createObjectURL(data.logo);
        setPreviewLogo(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [data.logo]);

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/vendor/profile', {
            forceFormData: true,
        });
    };

    const namaTampil = data.nama_organisasi?.trim() || 'Nama Organisasi Anda';
    const tipeTampil = LABEL_TIPE[data.tipe_organisasi] || 'Komunitas';
    const deskripsiTampil =
        data.deskripsi?.trim() || 'Deskripsi singkat organisasi penyelenggara akan tampil di sini secara real-time.';

    return (
        <VendorLayout
            judul="Profil Organisasi"
            subjudul="Lengkapi identitas organisasi Anda sebelum mempublikasikan lomba."
        >
            <Head title="Profil Organisasi - Vendor CaLo" />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Kolom Kiri: Form Terstruktur */}
                <form onSubmit={handleSubmit} className="space-y-6 lg:col-span-7">
                    {/* Bagian 1: Identitas Organisasi */}
                    <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
                        <div className="mb-5 flex items-center gap-2.5 border-b border-[#E2E8F0] pb-3.5">
                            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F5F3FF] text-xs font-extrabold text-[#6D28D0]">
                                1
                            </span>
                            <div>
                                <h2 className="text-sm font-extrabold text-[#0F172A]">Identitas Organisasi</h2>
                                <p className="text-xs text-[#64748B]">Informasi publik yang tampil pada halaman lomba</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                                {previewLogo ? (
                                    <img
                                        src={previewLogo}
                                        alt="Logo organisasi"
                                        className="h-16 w-16 rounded-2xl border border-[#E2E8F0] bg-white object-cover"
                                    />
                                ) : (
                                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F5F3FF] text-lg font-extrabold text-[#6D28D0]">
                                        {namaTampil.charAt(0).toUpperCase()}
                                    </div>
                                )}
                                <div className="flex-1">
                                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-semibold text-[#334155] hover:border-[#6D28D0] hover:text-[#6D28D0]">
                                        <Upload className="h-3.5 w-3.5" />
                                        <span>Unggah Logo Organisasi</span>
                                        <input
                                            type="file"
                                            accept=".jpg,.jpeg,.png,.webp"
                                            onChange={(e) => setData('logo', e.target.files?.[0] || null)}
                                            className="hidden"
                                        />
                                    </label>
                                    <p className="mt-1.5 text-[11px] text-[#64748B]">
                                        Format JPG, PNG, atau WebP · Maksimal 1 MB (SVG tidak diperbolehkan)
                                    </p>
                                    {errors.logo && <p className="mt-1 text-xs text-rose-600">{errors.logo}</p>}
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-[#334155]">
                                        Nama Organisasi
                                    </label>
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
                                    <label className="mb-1 block text-xs font-semibold text-[#334155]">
                                        Tipe Organisasi
                                    </label>
                                    <select
                                        value={data.tipe_organisasi}
                                        onChange={(e) => setData('tipe_organisasi', e.target.value)}
                                        className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                                    >
                                        {Object.entries(LABEL_TIPE).map(([kunci, label]) => (
                                            <option key={kunci} value={kunci}>
                                                {label}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.tipe_organisasi && (
                                        <p className="mt-1 text-xs text-rose-600">{errors.tipe_organisasi}</p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold text-[#334155]">
                                    Deskripsi Organisasi
                                </label>
                                <textarea
                                    rows={4}
                                    value={data.deskripsi}
                                    onChange={(e) => setData('deskripsi', e.target.value)}
                                    placeholder="Ceritakan profil singkat organisasi atau komunitas Anda..."
                                    className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                                    required
                                />
                                {errors.deskripsi && <p className="mt-1 text-xs text-rose-600">{errors.deskripsi}</p>}
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold text-[#334155]">
                                    Website Resmi (https://)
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
                        </div>
                    </section>

                    {/* Bagian 2: Data Penanggung Jawab (PIC) */}
                    <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6">
                        <div className="mb-5 flex items-center gap-2.5 border-b border-[#E2E8F0] pb-3.5">
                            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F5F3FF] text-xs font-extrabold text-[#6D28D0]">
                                2
                            </span>
                            <div>
                                <h2 className="text-sm font-extrabold text-[#0F172A]">Data Penanggung Jawab (PIC)</h2>
                                <p className="text-xs text-[#64748B]">
                                    Email & nomor HP terverifikasi diambil otomatis dari akun Anda
                                </p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-[#334155]">
                                    Email Kontak (Read-only)
                                </label>
                                <input
                                    type="email"
                                    value={data.email_kontak}
                                    readOnly
                                    className="w-full cursor-not-allowed rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm text-[#64748B]"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-xs font-semibold text-[#334155]">
                                    Nomor HP / WhatsApp (Read-only)
                                </label>
                                <input
                                    type="text"
                                    value={data.telepon_kontak}
                                    readOnly
                                    className="w-full cursor-not-allowed rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm text-[#64748B]"
                                />
                            </div>
                        </div>
                    </section>

                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={processing}
                            className="rounded-xl bg-[#6D28D0] px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#521BA6] disabled:opacity-50"
                        >
                            {processing ? 'Menyimpan...' : 'Simpan Profil Organisasi'}
                        </button>
                    </div>
                </form>

                {/* Kolom Kanan Sticky: Live Preview Penyelenggara */}
                <aside className="lg:col-span-5">
                    <div className="space-y-4 lg:sticky lg:top-24">
                        <div
                            className="rounded-2xl border border-[#521BA6] border-b-4 border-b-[#B8F818] p-6 text-white shadow-md"
                            style={{ background: 'linear-gradient(135deg, #6D28D0 0%, #521BA6 100%)' }}
                        >
                            <div className="mb-4 flex items-center justify-between">
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-[#B8F818]">
                                    <Sparkles className="h-3 w-3" />
                                    Live Preview Penyelenggara
                                </span>
                                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-white/80">
                                    <ShieldCheck className="h-3.5 w-3.5 text-[#B8F818]" />
                                    Terverifikasi
                                </span>
                            </div>

                            <div className="flex items-start gap-4">
                                {previewLogo ? (
                                    <img
                                        src={previewLogo}
                                        alt="Preview logo"
                                        className="h-14 w-14 shrink-0 rounded-2xl border-2 border-[#B8F818] bg-white object-cover"
                                    />
                                ) : (
                                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-[#B8F818] bg-white/15 text-lg font-black text-[#B8F818]">
                                        {namaTampil.charAt(0).toUpperCase()}
                                    </div>
                                )}
                                <div className="min-w-0 flex-1">
                                    <h3 className="truncate text-base font-extrabold text-white">{namaTampil}</h3>
                                    <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#B8F818] px-2.5 py-0.5 text-[11px] font-bold text-[#3E1282]">
                                        <Building2 className="h-3 w-3" />
                                        {tipeTampil}
                                    </span>
                                </div>
                            </div>

                            <p className="mt-4 line-clamp-3 text-xs leading-relaxed text-white/85">
                                {deskripsiTampil}
                            </p>

                            <div className="mt-4 space-y-1.5 border-t border-white/15 pt-3 text-[11px] text-white/80">
                                {data.tautan_website && (
                                    <div className="flex items-center gap-2 truncate">
                                        <Globe className="h-3.5 w-3.5 shrink-0 text-[#B8F818]" />
                                        <span className="truncate">{data.tautan_website}</span>
                                    </div>
                                )}
                                <div className="flex items-center gap-2 truncate">
                                    <Mail className="h-3.5 w-3.5 shrink-0 text-[#B8F818]" />
                                    <span className="truncate">{data.email_kontak}</span>
                                </div>
                                <div className="flex items-center gap-2 truncate">
                                    <Phone className="h-3.5 w-3.5 shrink-0 text-[#B8F818]" />
                                    <span className="truncate">{data.telepon_kontak}</span>
                                </div>
                            </div>
                        </div>

                        {/* Mini Preview Kartu Lomba */}
                        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4">
                            <div className="mb-2.5 text-[11px] font-bold tracking-wide text-[#64748B] uppercase">
                                Mini Preview Kartu Lomba
                            </div>
                            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="rounded-full bg-[#F5F3FF] px-2.5 py-0.5 text-[10px] font-bold text-[#6D28D0]">
                                        {tipeTampil}
                                    </span>
                                    <Trophy className="h-4 w-4 text-[#6D28D0]" />
                                </div>
                                <div className="mt-2.5 text-sm font-extrabold text-[#0F172A]">
                                    Contoh Lomba Nasional 2026
                                </div>
                                <div className="mt-2 flex items-center gap-2">
                                    {previewLogo ? (
                                        <img
                                            src={previewLogo}
                                            alt="Mini logo"
                                            className="h-5 w-5 rounded-full object-cover"
                                        />
                                    ) : (
                                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#6D28D0] text-[10px] font-bold text-white">
                                            {namaTampil.charAt(0).toUpperCase()}
                                        </span>
                                    )}
                                    <span className="truncate text-xs font-semibold text-[#475569]">
                                        Oleh {namaTampil}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </aside>
            </div>
        </VendorLayout>
    );
}
