import React from 'react';
import { Head, Link } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import { Users, ShieldCheck, Trophy, ClipboardList, ArrowUpRight } from 'lucide-react';

export default function Dashboard({ statistik, lombaTerbaru = [] }) {
    const totalVendor = (statistik.vendor_terverifikasi || 0) + (statistik.vendor_belum_otp || 0);
    const rasioVendor = totalVendor > 0 ? Math.round((statistik.vendor_terverifikasi / totalVendor) * 100) : 0;

    const totalLomba = (statistik.lomba_tayang || 0) + (statistik.lomba_arsip || 0);
    const rasioLomba = totalLomba > 0 ? Math.round((statistik.lomba_tayang / totalLomba) * 100) : 0;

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
            judul="Ringkasan Panel Admin"
            subjudul="Pantau metrik pengguna, status lomba, dan pendaftaran tim secara langsung."
        >
            <Head title="Ringkasan - Admin CaLo" />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Link
                    href="/admin/users?peran=mahasiswa"
                    className="group relative flex flex-col justify-between rounded-2xl border border-[#521BA6] border-b-4 border-b-[#3E1282] p-5 text-white transition-transform hover:-translate-y-0.5 motion-reduce:transition-none"
                    style={{ background: 'linear-gradient(135deg, #6D28D0 0%, #521BA6 100%)' }}
                >
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold tracking-wide text-[#F5F3FF]/85 uppercase">
                            Total Mahasiswa
                        </span>
                        <span className="rounded-lg bg-[#B8F818] p-1.5 text-[#521BA6]">
                            <Users className="h-4 w-4" />
                        </span>
                    </div>
                    <div className="mt-4 flex items-baseline justify-between">
                        <span className="text-3xl font-extrabold tracking-tight">
                            {statistik.total_mahasiswa}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#B8F818]">
                            Kelola <ArrowUpRight className="h-3.5 w-3.5" />
                        </span>
                    </div>
                </Link>

                <Link
                    href="/admin/users?peran=vendor"
                    className="group flex flex-col justify-between rounded-2xl border border-[#E2E8F0] border-b-4 border-b-[#CBD5E1] bg-white p-5 transition-transform hover:-translate-y-0.5 motion-reduce:transition-none"
                >
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold tracking-wide text-[#64748B] uppercase">
                            Vendor Terverifikasi
                        </span>
                        <span className="rounded-lg bg-[#F5F3FF] p-1.5 text-[#6D28D0]">
                            <ShieldCheck className="h-4 w-4" />
                        </span>
                    </div>
                    <div className="mt-3">
                        <div className="text-3xl font-extrabold text-[#0F172A]">
                            {statistik.vendor_terverifikasi}
                        </div>
                        <div className="mt-0.5 text-xs text-[#64748B]">
                            {statistik.vendor_belum_otp} belum OTP
                        </div>
                        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                                className="h-full rounded-full bg-[#6D28D0]"
                                style={{ width: `${rasioVendor}%` }}
                            />
                        </div>
                    </div>
                </Link>

                <Link
                    href="/admin/competitions"
                    className="group flex flex-col justify-between rounded-2xl border border-[#E2E8F0] border-b-4 border-b-[#CBD5E1] bg-white p-5 transition-transform hover:-translate-y-0.5 motion-reduce:transition-none"
                >
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold tracking-wide text-[#64748B] uppercase">
                            Lomba Tayang
                        </span>
                        <span className="rounded-lg bg-[#F5F3FF] p-1.5 text-[#6D28D0]">
                            <Trophy className="h-4 w-4" />
                        </span>
                    </div>
                    <div className="mt-3">
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-extrabold text-[#0F172A]">
                                {statistik.lomba_tayang}
                            </span>
                            <span className="text-xs text-[#64748B]">
                                / {statistik.lomba_arsip} arsip
                            </span>
                        </div>
                        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                            <div
                                className="h-full rounded-full bg-[#B8F818]"
                                style={{ width: `${rasioLomba}%` }}
                            />
                        </div>
                    </div>
                </Link>

                <Link
                    href="/admin/registrations"
                    className="group flex flex-col justify-between rounded-2xl border border-[#E2E8F0] border-b-4 border-b-[#CBD5E1] bg-white p-5 transition-transform hover:-translate-y-0.5 motion-reduce:transition-none"
                >
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold tracking-wide text-[#64748B] uppercase">
                            Total Pendaftaran Tim
                        </span>
                        <span className="rounded-lg bg-[#F5F3FF] p-1.5 text-[#6D28D0]">
                            <ClipboardList className="h-4 w-4" />
                        </span>
                    </div>
                    <div className="mt-4 flex items-baseline justify-between">
                        <span className="text-3xl font-extrabold text-[#0F172A]">
                            {statistik.total_pendaftaran}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#6D28D0]">
                            Pantau <ArrowUpRight className="h-3.5 w-3.5" />
                        </span>
                    </div>
                </Link>
            </div>

            <section className="mt-6 rounded-2xl border border-[#E2E8F0] bg-white">
                <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4">
                    <div>
                        <h2 className="text-sm font-bold text-[#0F172A]">Lomba Terbaru</h2>
                        <p className="text-xs text-[#64748B]">5 entri lomba terakhir yang masuk ke sistem</p>
                    </div>
                    <Link
                        href="/admin/competitions"
                        className="text-xs font-semibold text-[#6D28D0] hover:underline"
                    >
                        Kelola Lomba →
                    </Link>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                            <tr>
                                <th className="px-5 py-3">Judul Lomba</th>
                                <th className="px-5 py-3">Kategori</th>
                                <th className="px-5 py-3">Penyelenggara</th>
                                <th className="px-5 py-3 whitespace-nowrap">Tanggal Mulai</th>
                                <th className="px-5 py-3 whitespace-nowrap">Waktu Mulai</th>
                                <th className="px-5 py-3 whitespace-nowrap">Tanggal Akhir</th>
                                <th className="px-5 py-3 whitespace-nowrap">Waktu Akhir</th>
                                <th className="px-5 py-3">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E2E8F0]">
                            {lombaTerbaru.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="px-5 py-8 text-center text-xs text-[#64748B]">
                                        Belum ada data lomba.
                                    </td>
                                </tr>
                            ) : (
                                lombaTerbaru.map((lomba) => (
                                    <tr key={lomba.id} className="hover:bg-slate-50/70">
                                        <td className="px-5 py-3.5 font-semibold text-[#0F172A]">{lomba.judul}</td>
                                        <td className="px-5 py-3.5 text-[#475569]">{lomba.kategori}</td>
                                        <td className="px-5 py-3.5 text-[#475569]">{lomba.penyelenggara}</td>
                                        <td className="px-5 py-3.5 text-xs whitespace-nowrap text-[#475569]">{lomba.tanggal_mulai_label || '-'}</td>
                                        <td className="px-5 py-3.5 text-xs whitespace-nowrap text-[#475569]">{lomba.waktu_mulai_jam_label || '-'}</td>
                                        <td className="px-5 py-3.5 text-xs whitespace-nowrap text-[#475569]">{lomba.tanggal_akhir_label || '-'}</td>
                                        <td className="px-5 py-3.5 text-xs whitespace-nowrap text-[#475569]">{lomba.waktu_akhir_jam_label || '-'}</td>
                                        <td className="px-5 py-3.5">
                                            <span
                                                className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                                                    badgeStatus[lomba.status] || 'bg-slate-100 text-slate-700'
                                                }`}
                                            >
                                                {labelStatus[lomba.status] || lomba.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </AdminLayout>
    );
}
