import { useEffect, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { ChevronUp } from 'lucide-react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import CaloLogo from '../CaloLogo';

const NAV_LINKS = [
    { id: 'beranda', href: '#beranda', label: 'BERANDA' },
    { id: 'tentang', href: '#tentang', label: 'TENTANG KAMI' },
    { id: 'lombaPilihan', href: '#lombaPilihan', label: 'LOMBA PILIHAN' },
    { id: 'partner', href: '#partner', label: 'MITRA LOMBA' },
];

function getDashboardHref(user) {
    if (!user) return '/login';
    if (user.role === 'admin') return '/admin/dashboard';
    if (user.role === 'vendor') return '/vendor/competitions';
    if (user.role === 'student') return '/student';
    return '/login';
}

export default function Navbar() {
    const [mobileOpen, setMobileOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [activeSection, setActiveSection] = useState('beranda');
    const { auth } = usePage().props;
    const authUser = auth?.user;
    const isDashboardRole = authUser?.role === 'admin' || authUser?.role === 'vendor' || authUser?.role === 'student';
    const actionHref = getDashboardHref(authUser);
    const actionLabel = isDashboardRole ? 'DASHBOARD' : 'MASUK';

    const activeIndex = Math.max(0, NAV_LINKS.findIndex((item) => item.id === activeSection));
    const activeItem = NAV_LINKS[activeIndex];

    useEffect(() => {
        const updateScrollState = () => {
            const y = window.scrollY;
            setScrolled(y > 24);

            const probeY = window.innerHeight * 0.35;
            const ids = ['partner', 'lombaPilihan', 'tentang'];
            let matched = 'beranda';
            for (const id of ids) {
                const el = document.getElementById(id);
                if (!el) continue;
                const rect = el.getBoundingClientRect();
                if (rect.top <= probeY) {
                    matched = id;
                    break;
                }
            }
            setActiveSection(matched);
        };

        updateScrollState();
        window.addEventListener('scroll', updateScrollState, { passive: true });
        window.addEventListener('resize', updateScrollState, { passive: true });
        return () => {
            window.removeEventListener('scroll', updateScrollState);
            window.removeEventListener('resize', updateScrollState);
        };
    }, []);

    useEffect(() => {
        if (!mobileOpen) return undefined;
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                setMobileOpen(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [mobileOpen]);

    return (
        <>
            <header className="fixed top-0 inset-x-0 z-[60] pointer-events-none">
                <nav
                    aria-label="Navigasi Landing"
                    className={`pointer-events-auto w-full px-4 sm:px-8 lg:px-14 xl:px-20 2xl:px-24 flex items-center justify-between gap-3 sm:gap-4 transition-[background-color,padding,border-color,box-shadow] duration-200 ${
                        scrolled
                            ? 'bg-calo-purple/92 backdrop-blur-md border-b-2 border-calo-lime/35 shadow-[0_8px_28px_rgba(20,5,41,0.4)] py-2.5 sm:py-3'
                            : 'bg-transparent border-b-2 border-transparent pt-3 sm:pt-5 lg:pt-6 pb-2'
                    }`}
                >
                    <a
                        href="#beranda"
                        className="flex items-center group rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-lime"
                        aria-label="Beranda CaLo"
                    >
                        <CaloLogo className="h-9 sm:h-11 lg:h-12 xl:h-14 w-auto transition-transform duration-200 group-hover:scale-105" />
                    </a>

                    <LayoutGroup id="landing-nav-links">
                        <div className="hidden md:flex items-center gap-8 lg:gap-12 xl:gap-16">
                            {NAV_LINKS.map((item) => {
                                const isActive = activeSection === item.id;
                                return (
                                    <a
                                        key={item.href}
                                        href={item.href}
                                        className={`relative py-1 rounded transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-lime ${
                                            isActive
                                                ? 'text-xs lg:text-sm xl:text-base font-extrabold uppercase tracking-[0.18em] text-calo-lime'
                                                : 'text-xs lg:text-sm xl:text-base font-bold uppercase tracking-[0.18em] text-calo-lime/80 hover:text-calo-lime'
                                        }`}
                                    >
                                        <span>{item.label}</span>
                                        {isActive && (
                                            <motion.span
                                                layoutId="landingNavActiveLine"
                                                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                                className="absolute inset-x-0 -bottom-1 h-[2.5px] rounded-full bg-calo-lime"
                                                aria-hidden="true"
                                            />
                                        )}
                                    </a>
                                );
                            })}
                        </div>
                    </LayoutGroup>

                    <div className="flex items-center gap-2 sm:gap-3">
                        <a
                            href={actionHref}
                            className="px-4 sm:px-7 lg:px-9 xl:px-11 py-2 sm:py-2.5 lg:py-2.5 xl:py-3 text-[11px] sm:text-xs lg:text-sm xl:text-base font-extrabold uppercase tracking-[0.16em] sm:tracking-[0.18em] text-calo-lime border-2 border-calo-lime bg-calo-purpleDark hover:bg-calo-lime hover:text-calo-purple transition-colors rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        >
                            {actionLabel}
                        </a>
                    </div>
                </nav>
            </header>

            {/* Mobile Dismiss Backdrop */}
            <AnimatePresence>
                {mobileOpen && (
                    <motion.button
                        type="button"
                        aria-label="Tutup Navigasi Section"
                        onClick={() => setMobileOpen(false)}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.18 }}
                        className="md:hidden fixed inset-0 z-[55] bg-[#140529]/50 backdrop-blur-[2px]"
                    />
                )}
            </AnimatePresence>

            {/* Mobile Floating Expandable Section Pill + Numberless Vertical Connected Stepper */}
            <div className="md:hidden fixed inset-x-0 bottom-0 z-[60] pointer-events-none flex flex-col items-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                <AnimatePresence>
                    {mobileOpen && (
                        <motion.nav
                            id="mobile-section-stepper"
                            aria-label="Navigasi Section Mobile"
                            initial={{ opacity: 0, y: 14, scale: 0.94 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                            className="pointer-events-auto mb-2.5 w-full max-w-[264px] rounded-2xl bg-calo-purpleDark/95 backdrop-blur-md border-2 border-calo-lime p-3 shadow-[0_14px_34px_rgba(20,5,41,0.65),4px_4px_0_#B8F818]"
                        >
                            <div className="flex flex-col">
                                {NAV_LINKS.map((item, idx) => {
                                    const isActive = item.id === activeSection;
                                    const isPassed = idx < activeIndex;
                                    const hasTopLine = idx > 0;
                                    const hasBottomLine = idx < NAV_LINKS.length - 1;

                                    return (
                                        <a
                                            key={item.href}
                                            href={item.href}
                                            onClick={() => setMobileOpen(false)}
                                            aria-current={isActive ? 'location' : undefined}
                                            className={`relative flex items-center gap-3 px-2.5 py-2.5 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                                                isActive ? 'bg-calo-lime/15' : 'hover:bg-white/10'
                                            }`}
                                        >
                                            <span
                                                className="relative w-4 self-stretch flex items-center justify-center shrink-0"
                                                aria-hidden="true"
                                            >
                                                {hasTopLine && (
                                                    <span
                                                        className={`absolute top-0 bottom-1/2 left-1/2 -translate-x-1/2 w-[2px] ${
                                                            idx <= activeIndex ? 'bg-calo-lime/80' : 'bg-white/20'
                                                        }`}
                                                    />
                                                )}
                                                {hasBottomLine && (
                                                    <span
                                                        className={`absolute top-1/2 bottom-0 left-1/2 -translate-x-1/2 w-[2px] ${
                                                            idx < activeIndex ? 'bg-calo-lime/80' : 'bg-white/20'
                                                        }`}
                                                    />
                                                )}
                                                <span
                                                    className={`relative z-10 w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center transition-colors ${
                                                        isActive
                                                            ? 'bg-calo-lime border-calo-lime shadow-[0_0_12px_rgba(184,248,24,0.8)]'
                                                            : isPassed
                                                                ? 'bg-calo-purple border-calo-lime'
                                                                : 'bg-[#260856] border-white/35'
                                                    }`}
                                                >
                                                    {isActive && <span className="w-1.5 h-1.5 rounded-full bg-calo-purpleDark" />}
                                                    {isPassed && <span className="w-1.5 h-1.5 rounded-full bg-calo-lime" />}
                                                </span>
                                            </span>

                                            <span
                                                className={`text-xs uppercase tracking-[0.16em] ${
                                                    isActive
                                                        ? 'font-extrabold text-calo-lime'
                                                        : isPassed
                                                            ? 'font-bold text-white/90'
                                                            : 'font-bold text-white/65'
                                                }`}
                                            >
                                                {item.label}
                                            </span>
                                        </a>
                                    );
                                })}
                            </div>
                        </motion.nav>
                    )}
                </AnimatePresence>

                <button
                    type="button"
                    onClick={() => setMobileOpen((prev) => !prev)}
                    aria-expanded={mobileOpen}
                    aria-controls="mobile-section-stepper"
                    aria-label={mobileOpen ? 'Tutup Navigasi Section' : 'Buka Navigasi Section'}
                    className="pointer-events-auto inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-calo-purpleDark/95 backdrop-blur-md border-2 border-calo-lime text-white shadow-[0_10px_28px_rgba(20,5,41,0.6),3px_3px_0_#B8F818] active:translate-y-0.5 transition-[transform,background-color,color] duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                    <span
                        className="w-2.5 h-2.5 rounded-full bg-calo-lime shadow-[0_0_8px_rgba(184,248,24,0.85)] shrink-0"
                        aria-hidden="true"
                    />
                    <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-calo-lime whitespace-nowrap">
                        {activeItem.label}
                    </span>
                    <ChevronUp
                        className={`w-4 h-4 text-calo-lime shrink-0 transition-transform duration-200 ${
                            mobileOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                    />
                </button>
            </div>
        </>
    );
}
