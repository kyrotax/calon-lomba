import { useState } from 'react';
import { usePage } from '@inertiajs/react';
import CaloLogo from '../CaloLogo';

const NAV_LINKS = [
    { href: '#beranda', label: 'BERANDA', primary: true },
    { href: '#tentang', label: 'TENTANG KAMI', primary: false },
    { href: '#lombaPilihan', label: 'LOMBA PILIHAN', primary: false },
    { href: '#partner', label: 'PARTNER WITH US', primary: false },
];

function getDashboardHref(user) {
    if (!user) return '/login';
    if (user.role === 'admin') return '/admin/dashboard';
    if (user.role === 'vendor') return '/vendor/competitions';
    return '/login';
}

export default function Navbar() {
    const [mobileOpen, setMobileOpen] = useState(false);
    const { auth } = usePage().props;
    const authUser = auth?.user;
    const isDashboardRole = authUser?.role === 'admin' || authUser?.role === 'vendor';
    const actionHref = getDashboardHref(authUser);
    const actionLabel = isDashboardRole ? 'DASHBOARD' : 'MASUK';

    return (
        <>
            <nav className="relative z-30 w-full px-4 sm:px-8 lg:px-14 xl:px-20 2xl:px-24 pt-3 sm:pt-5 lg:pt-6 flex items-center justify-between gap-3 sm:gap-4">
                <a
                    href="#beranda"
                    className="flex items-center group rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-lime"
                    aria-label="Beranda CaLo"
                >
                    <CaloLogo className="h-9 sm:h-12 lg:h-14 xl:h-16 w-auto transition-transform duration-200 group-hover:scale-105" />
                </a>

                <div className="hidden md:flex items-center gap-8 lg:gap-12 xl:gap-16">
                    {NAV_LINKS.map((item) => (
                        <a
                            key={item.href}
                            href={item.href}
                            className={`rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-lime ${
                                item.primary
                                    ? 'text-xs lg:text-sm xl:text-base font-extrabold uppercase tracking-[0.18em] text-calo-lime underline decoration-2 underline-offset-8'
                                    : 'text-xs lg:text-sm xl:text-base font-bold uppercase tracking-[0.18em] text-calo-lime/80 hover:text-calo-lime transition-colors'
                            }`}
                        >
                            {item.label}
                        </a>
                    ))}
                </div>

                <div className="flex items-center gap-2 sm:gap-3">
                    <a
                        href={actionHref}
                        className="px-4 sm:px-7 lg:px-9 xl:px-11 py-2 sm:py-2.5 lg:py-3 xl:py-3.5 text-[11px] sm:text-xs lg:text-sm xl:text-base font-extrabold uppercase tracking-[0.16em] sm:tracking-[0.18em] text-calo-lime border-2 border-calo-lime bg-calo-purpleDark hover:bg-calo-lime hover:text-calo-purple transition-colors rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                        {actionLabel}
                    </a>

                    <button
                        type="button"
                        onClick={() => setMobileOpen((prev) => !prev)}
                        aria-label="Buka Menu Navigasi"
                        aria-expanded={mobileOpen}
                        className="md:hidden w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl border-2 border-calo-lime bg-calo-purpleDark text-calo-lime cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24" aria-hidden="true">
                            {mobileOpen ? (
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            ) : (
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                            )}
                        </svg>
                    </button>
                </div>
            </nav>

            {mobileOpen && (
                <div className="md:hidden relative z-30 mx-5 mt-3 p-4 rounded-2xl bg-calo-purpleDark border-2 border-calo-lime">
                    <div className="flex flex-col gap-3">
                        {NAV_LINKS.map((item) => (
                            <a
                                key={item.href}
                                href={item.href}
                                onClick={() => setMobileOpen(false)}
                                className={
                                    item.primary
                                        ? 'text-xs font-extrabold uppercase tracking-[0.18em] text-calo-lime py-1'
                                        : 'text-xs font-bold uppercase tracking-[0.18em] text-calo-lime/80 hover:text-calo-lime py-1'
                                }
                            >
                                {item.label}
                            </a>
                        ))}
                    </div>
                </div>
            )}
        </>
    );
}
