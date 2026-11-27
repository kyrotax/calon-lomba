import React, { useState } from 'react';
import { Link, usePage, router } from '@inertiajs/react';
import { Trophy, Building2, LogOut, Menu, X } from 'lucide-react';

export default function VendorLayout({ children, judul, subjudul }) {
    const { auth, flash } = usePage().props;
    const [sidebarTerbuka, setSidebarTerbuka] = useState(false);

    const urlSaatIni = typeof window !== 'undefined' ? window.location.pathname : '';

    const menuItems = [
        {
            label: 'Kelola Lomba',
            href: '/vendor/competitions',
            icon: Trophy,
            aktif: urlSaatIni.startsWith('/vendor/competitions'),
        },
        {
            label: 'Profil Organisasi',
            href: '/vendor/profile',
            icon: Building2,
            aktif: urlSaatIni.startsWith('/vendor/profile'),
        },
    ];

    const handleLogout = (e) => {
        e.preventDefault();
        router.post('/logout');
    };

    return (
        <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
            {sidebarTerbuka && (
                <div
                    className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden"
                    onClick={() => setSidebarTerbuka(false)}
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col text-white transition-transform duration-200 lg:translate-x-0 ${
                    sidebarTerbuka ? 'translate-x-0' : '-translate-x-full'
                }`}
                style={{ background: 'linear-gradient(180deg, #6D28D0 0%, #521BA6 100%)' }}
            >
                <div className="flex items-center justify-between border-b border-white/15 px-5 py-5">
                    <div className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#B8F818] text-sm font-black text-[#521BA6]">
                            CL
                        </span>
                        <div>
                            <div className="text-sm font-extrabold tracking-tight">CaLo Vendor</div>
                            <div className="text-[11px] text-white/75">Portal Penyelenggara</div>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => setSidebarTerbuka(false)}
                        className="rounded-lg p-1 text-white/80 hover:bg-white/10 lg:hidden"
                        aria-label="Tutup menu"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <nav className="flex-1 space-y-1.5 px-3 py-5">
                    {menuItems.map((item) => {
                        const Icon = item.icon;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                                    item.aktif
                                        ? 'bg-[#B8F818] text-[#3E1282]'
                                        : 'text-white/85 hover:bg-white/10 hover:text-white'
                                }`}
                            >
                                <Icon className="h-4 w-4" />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                <div className="border-t border-white/15 p-4">
                    <div className="mb-3 rounded-xl bg-white/10 px-3 py-2.5">
                        <div className="truncate text-xs font-bold text-white">
                            {auth?.user?.organization_name || auth?.user?.name || 'Vendor'}
                        </div>
                        <div className="truncate text-[11px] text-white/70">{auth?.user?.email}</div>
                    </div>
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 px-3 py-2 text-xs font-semibold text-white hover:bg-white/10"
                    >
                        <LogOut className="h-3.5 w-3.5" />
                        <span>Keluar</span>
                    </button>
                </div>
            </aside>

            <div className="lg:pl-64">
                <header className="sticky top-0 z-20 border-b border-[#E2E8F0] bg-white/95 px-5 py-4 backdrop-blur">
                    <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={() => setSidebarTerbuka(true)}
                                className="rounded-lg border border-[#E2E8F0] p-2 text-[#475569] lg:hidden"
                                aria-label="Buka menu"
                            >
                                <Menu className="h-4 w-4" />
                            </button>
                            <div>
                                <h1 className="text-lg font-extrabold tracking-tight text-[#0F172A]">{judul}</h1>
                                {subjudul && <p className="text-xs text-[#64748B]">{subjudul}</p>}
                            </div>
                        </div>
                    </div>
                </header>

                <main className="p-5 sm:p-6">
                    {flash?.success && (
                        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
                            {flash.success}
                        </div>
                    )}
                    {flash?.error && (
                        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-800">
                            {flash.error}
                        </div>
                    )}
                    {children}
                </main>
            </div>
        </div>
    );
}
