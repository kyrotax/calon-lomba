import React, { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    LayoutDashboard,
    Users,
    Trophy,
    ClipboardList,
    GraduationCap,
    Compass,
    ArrowLeft,
    LogOut,
    Menu,
    X,
    CheckCircle2,
    AlertCircle,
} from 'lucide-react';

export default function AdminLayout({ judul, subjudul, aksiAtas, children }) {
    const { url, props } = usePage();
    const [menuTerbuka, setMenuTerbuka] = useState(false);
    const flashSuccess = props?.flash?.success;
    const flashError = props?.flash?.error;

    const menuNavigasi = [
        { nama: 'Ringkasan', href: '/admin/dashboard', ikon: LayoutDashboard, aktif: url.startsWith('/admin/dashboard') },
        { nama: 'Kelola Akun', href: '/admin/users', ikon: Users, aktif: url.startsWith('/admin/users') },
        { nama: 'Kelola Lomba', href: '/admin/competitions', ikon: Trophy, aktif: url.startsWith('/admin/competitions') },
        { nama: 'Pantau Registrasi', href: '/admin/registrations', ikon: ClipboardList, aktif: url.startsWith('/admin/registrations') },
        { nama: 'Informasi Dosen', href: '/admin/dosen', ikon: GraduationCap, aktif: url.startsWith('/admin/dosen') },
        { nama: 'Katalog Lomba', href: '/student', ikon: Compass, aktif: url.startsWith('/student') },
    ];

    const SidebarContent = () => (
        <div className="flex h-full flex-col justify-between gap-5 p-4 text-[#F5F3FF]">
            <div>
                <div className="flex items-center gap-3 border-b border-[#F5F3FF]/20 px-2 pb-4">
                    <div
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#B8F818] text-sm font-extrabold tracking-tight text-[#521BA6]"
                        style={{ boxShadow: '0 3px 0 #3E1282' }}
                    >
                        CL
                    </div>
                    <div>
                        <div className="text-[15px] font-bold leading-tight text-[#F5F3FF]">CaLo Admin</div>
                        <div className="text-[11px] font-medium text-[#F5F3FF]/75">Panel Manajemen</div>
                    </div>
                </div>

                <nav className="mt-4 flex flex-col gap-1.5" aria-label="Navigasi Admin">
                    {menuNavigasi.map((item) => {
                        const Ikon = item.ikon;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setMenuTerbuka(false)}
                                className={`flex w-full items-center gap-2.5 rounded-xl border-l-[3px] px-3 py-2.5 text-[13.5px] font-semibold transition-colors ${
                                    item.aktif
                                        ? 'border border-[#B8F818]/35 border-l-[#B8F818] bg-[#521BA6] text-[#B8F818]'
                                        : 'border border-transparent border-l-transparent text-[#F5F3FF]/85 hover:bg-[#F5F3FF]/10 hover:text-white'
                                }`}
                            >
                                <Ikon className="h-4 w-4 shrink-0" />
                                <span>{item.nama}</span>
                            </Link>
                        );
                    })}
                </nav>
            </div>

            <div className="flex flex-col gap-2.5">
                <Link
                    href="/"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#B8F818]/45 bg-[#521BA6]/65 px-3 py-2.5 text-xs font-semibold text-[#F5F3FF] transition-colors hover:bg-[#B8F818] hover:text-[#521BA6]"
                >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Kembali ke Website</span>
                </Link>

                <button
                    type="button"
                    onClick={() => router.post('/logout')}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-rose-300/40 bg-rose-950/35 px-3 py-2.5 text-xs font-semibold text-[#F5F3FF] transition-colors hover:bg-rose-600 hover:text-white"
                >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Keluar (Logout)</span>
                </button>

                <div className="rounded-xl border border-[#F5F3FF]/15 bg-[#521BA6]/70 p-3 text-[11.5px] text-[#F5F3FF]/80">
                    <strong className="mb-0.5 block text-xs text-[#B8F818]">Mode Admin Aktif</strong>
                    <span>Zona waktu tampilan: WIB (Asia/Jakarta)</span>
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] md:grid md:grid-cols-[248px_1fr]">
            <aside
                className="hidden md:block"
                style={{ background: 'linear-gradient(180deg, #6D28D0 0%, #521BA6 100%)' }}
            >
                <div className="sticky top-0 h-screen">
                    <SidebarContent />
                </div>
            </aside>

            {menuTerbuka && (
                <div className="fixed inset-0 z-50 flex md:hidden">
                    <div
                        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
                        onClick={() => setMenuTerbuka(false)}
                    />
                    <aside
                        className="relative z-10 w-64 max-w-[80vw]"
                        style={{ background: 'linear-gradient(180deg, #6D28D0 0%, #521BA6 100%)' }}
                    >
                        <button
                            type="button"
                            onClick={() => setMenuTerbuka(false)}
                            aria-label="Tutup menu"
                            className="absolute top-3 right-3 rounded-lg p-1.5 text-[#F5F3FF]/80 hover:bg-white/10 hover:text-white"
                        >
                            <X className="h-5 w-5" />
                        </button>
                        <SidebarContent />
                    </aside>
                </div>
            )}

            <div className="flex min-w-0 flex-col">
                <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] bg-white px-4 py-3.5 sm:px-6">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMenuTerbuka(true)}
                            aria-label="Buka menu navigasi"
                            className="rounded-lg border border-[#E2E8F0] p-2 text-[#0F172A] hover:bg-slate-50 md:hidden"
                        >
                            <Menu className="h-4 w-4" />
                        </button>
                        <div>
                            <h1 className="text-[17px] font-bold text-[#0F172A]">{judul}</h1>
                            {subjudul && <p className="text-xs text-[#64748B]">{subjudul}</p>}
                        </div>
                    </div>
                    {aksiAtas && <div className="flex flex-wrap items-center gap-2.5">{aksiAtas}</div>}
                </header>

                <main className="flex-1 p-4 sm:p-6">
                    {flashSuccess && (
                        <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
                            <CheckCircle2 className="h-4 w-4 shrink-0" />
                            <span>{flashSuccess}</span>
                        </div>
                    )}
                    {flashError && (
                        <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
                            <AlertCircle className="h-4 w-4 shrink-0" />
                            <span>{flashError}</span>
                        </div>
                    )}
                    {children}
                </main>
            </div>
        </div>
    );
}
